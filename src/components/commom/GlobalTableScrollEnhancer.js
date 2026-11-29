import React, { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

const INTERACTIVE_SELECTOR = [
  "button",
  "a",
  "input",
  "textarea",
  "select",
  "option",
  "label",
  "[role='button']",
  "[contenteditable='true']",
  ".ant-select",
  ".ant-picker",
  ".ant-checkbox-wrapper",
  ".ant-radio-wrapper",
  ".ant-btn",
  ".ant-switch",
].join(", ");

const DRAG_THRESHOLD_PX = 6;
const TEXT_HIT_PADDING_PX = 2;

// Tái sử dụng duy nhất 1 Range để tránh cấp phát/GC liên tục khi di chuột
let sharedRange = null;
function getSharedRange() {
  if (!sharedRange && typeof document !== "undefined") {
    sharedRange = document.createRange();
  }
  return sharedRange;
}

/**
 * Kiểm tra O(1) bằng document.caretPositionFromPoint (fallback caretRangeFromPoint)
 * xem tọa độ (clientX, clientY) có đang nằm trực tiếp trên ký tự văn bản hay không.
 */
function isPointOverText(clientX, clientY) {
  let node = null;
  let offset = 0;

  if (typeof document.caretPositionFromPoint === "function") {
    const pos = document.caretPositionFromPoint(clientX, clientY);
    if (!pos) return false;
    node = pos.offsetNode;
    offset = pos.offset;
  } else if (typeof document.caretRangeFromPoint === "function") {
    const r = document.caretRangeFromPoint(clientX, clientY);
    if (!r) return false;
    node = r.startContainer;
    offset = r.startOffset;
  } else {
    return false;
  }

  if (!node || node.nodeType !== Node.TEXT_NODE) return false;
  const text = node.nodeValue;
  if (!text || !text.trim()) return false;

  const len = text.length;
  const from = Math.max(0, Math.min(offset - 1, len - 1));
  const to = Math.min(len, Math.max(offset + 1, from + 1));

  // Bỏ qua khoảng trắng/xuống dòng thuần (ví dụ khoảng đệm indent JSX)
  if (!/\S/.test(text.slice(from, to))) return false;

  const range = getSharedRange();
  if (!range) return false;

  range.setStart(node, from);
  range.setEnd(node, to);
  const rects = range.getClientRects();

  for (let i = 0; i < rects.length; i++) {
    const rect = rects[i];
    if (
      rect.width > 0 &&
      rect.height > 0 &&
      clientX >= rect.left - TEXT_HIT_PADDING_PX &&
      clientX <= rect.right + TEXT_HIT_PADDING_PX &&
      clientY >= rect.top - TEXT_HIT_PADDING_PX &&
      clientY <= rect.bottom + TEXT_HIT_PADDING_PX
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Bộ hỗ trợ cuộn ngang thông minh & tối ưu hiệu năng cho toàn bộ bảng (.overflow-x-auto):
 * 1. Vùng có chữ: phát hiện O(1) bằng caretPositionFromPoint -> cursor: text & bôi đen tự nhiên.
 * 2. Vùng trống không có chữ trên bảng tràn ngang: cursor: grab/grabbing -> kéo chuột trượt ngang.
 * 3. Shift + Lăn chuột để cuộn ngang tức thì tại bất kỳ vị trí nào trên bảng.
 * 4. Thanh trượt ngang nổi dính đáy màn hình tự xuất hiện khi bảng tràn ngang và đáy thật đang khuất phía dưới.
 */
function GlobalTableScrollEnhancer({ scrollContainerId = "main-scroll-container" }) {
  const { pathname } = useLocation();
  const floatingBarRef = useRef(null);
  const floatingInnerRef = useRef(null);
  const activeTableRef = useRef(null);

  useEffect(() => {
    let rafId = null;
    let cursorRafId = null;
    let pendingPointer = null;
    let scrollOwner = null; // "bar" | "table" | null
    let ownerReleaseTimer = null;
    let isPointerOnBar = false;
    let suppressClickUntil = 0;
    let lastHoveredContainer = null;
    let lastCursorState = "none"; // "none" | "text" | "grab"

    const claimScrollOwner = (owner) => {
      scrollOwner = owner;
      if (ownerReleaseTimer) {
        clearTimeout(ownerReleaseTimer);
        ownerReleaseTimer = null;
      }
      if (!isPointerOnBar) {
        ownerReleaseTimer = setTimeout(() => {
          if (!isPointerOnBar) {
            scrollOwner = null;
          }
          ownerReleaseTimer = null;
        }, 120);
      }
    };

    // Drag-to-pan state
    const pan = {
      container: null,
      startX: 0,
      startY: 0,
      startScrollLeft: 0,
      active: false,
    };

    const setCursorState = (container, nextState) => {
      if (lastHoveredContainer && lastHoveredContainer !== container) {
        lastHoveredContainer.classList.remove("can-pan-here", "is-over-text");
        lastHoveredContainer = null;
        lastCursorState = "none";
      }
      if (!container) {
        lastCursorState = "none";
        return;
      }
      if (lastHoveredContainer === container && lastCursorState === nextState) {
        return; // Không chạm DOM khi trạng thái không đổi
      }
      lastHoveredContainer = container;
      lastCursorState = nextState;

      if (nextState === "text") {
        container.classList.add("is-over-text");
        container.classList.remove("can-pan-here");
      } else if (nextState === "grab") {
        container.classList.add("can-pan-here");
        container.classList.remove("is-over-text");
      } else {
        container.classList.remove("can-pan-here", "is-over-text");
      }
    };

    const getScrollableTables = () => {
      const nodes = document.querySelectorAll(".overflow-x-auto");
      const result = [];
      nodes.forEach((el) => {
        if (!el.querySelector("table")) return;
        const overflow = el.scrollWidth > el.clientWidth + 2;
        if (overflow) {
          el.classList.add("has-horizontal-overflow");
          result.push(el);
        } else {
          el.classList.remove("has-horizontal-overflow", "can-pan-here", "is-over-text");
          if (lastHoveredContainer === el) {
            lastHoveredContainer = null;
            lastCursorState = "none";
          }
        }
      });
      return result;
    };

    const hideFloatingBar = () => {
      const bar = floatingBarRef.current;
      if (bar && bar.style.display !== "none") {
        bar.style.display = "none";
      }
      activeTableRef.current = null;
    };

    const updateFloatingBar = () => {
      rafId = null;
      if (isPointerOnBar) return;
      const bar = floatingBarRef.current;
      const inner = floatingInnerRef.current;
      if (!bar || !inner) return;

      const tables = getScrollableTables();
      if (tables.length === 0) {
        hideFloatingBar();
        return;
      }

      const vh = window.innerHeight;
      let candidate = null;
      let candidateRect = null;

      for (const el of tables) {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 60 && rect.top < vh - 56 && rect.bottom > vh - 4) {
          candidate = el;
          candidateRect = rect;
          break;
        }
      }

      if (!candidate || !candidateRect) {
        hideFloatingBar();
        return;
      }

      activeTableRef.current = candidate;
      const nextLeft = `${Math.max(0, Math.round(candidateRect.left + candidate.clientLeft))}px`;
      const nextWidth = `${candidate.clientWidth}px`;
      const nextInnerWidth = `${candidate.scrollWidth}px`;
      if (bar.style.display !== "block") bar.style.display = "block";
      if (bar.style.left !== nextLeft) bar.style.left = nextLeft;
      if (bar.style.width !== nextWidth) bar.style.width = nextWidth;
      if (inner.style.width !== nextInnerWidth) inner.style.width = nextInnerWidth;

      if (scrollOwner === null && Math.abs(bar.scrollLeft - candidate.scrollLeft) >= 1) {
        bar.scrollLeft = candidate.scrollLeft;
      }
    };

    const scheduleUpdate = () => {
      if (rafId == null) {
        rafId = requestAnimationFrame(updateFloatingBar);
      }
    };

    const handleBarPointerDown = () => {
      isPointerOnBar = true;
      scrollOwner = "bar";
      if (ownerReleaseTimer) {
        clearTimeout(ownerReleaseTimer);
        ownerReleaseTimer = null;
      }
    };

    const handleGlobalPointerRelease = () => {
      if (!isPointerOnBar) return;
      isPointerOnBar = false;
      claimScrollOwner("bar");
    };

    const handleBarScroll = () => {
      const bar = floatingBarRef.current;
      const target = activeTableRef.current;
      if (!bar || !target || scrollOwner === "table") return;
      claimScrollOwner("bar");
      if (Math.abs(target.scrollLeft - bar.scrollLeft) >= 1) {
        target.scrollLeft = bar.scrollLeft;
      }
    };

    const handleAnyScroll = (e) => {
      const target = e.target;
      if (target === floatingBarRef.current) return;
      if (target && target === activeTableRef.current && floatingBarRef.current) {
        if (scrollOwner === "bar") return;
        claimScrollOwner("table");
        if (Math.abs(floatingBarRef.current.scrollLeft - target.scrollLeft) >= 1) {
          floatingBarRef.current.scrollLeft = target.scrollLeft;
        }
        return;
      }
      scheduleUpdate();
    };

    const handleWheel = (e) => {
      if (!e.shiftKey) return;
      const container = e.target?.closest?.(".overflow-x-auto");
      if (!container || !container.querySelector("table")) return;
      if (container.scrollWidth <= container.clientWidth + 2) return;

      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (delta !== 0) {
        container.scrollLeft += delta;
        e.preventDefault();
      }
    };

    // Chạy tối đa 1 lần / frame (rAF) để không bao giờ gây nghẽn chuột polling rate cao
    const flushHoverCursor = () => {
      cursorRafId = null;
      const evt = pendingPointer;
      pendingPointer = null;
      if (!evt || pan.container) return;

      const { target, clientX, clientY } = evt;
      const container =
        target && typeof target.closest === "function"
          ? target.closest(".overflow-x-auto.has-horizontal-overflow")
          : null;

      if (!container || !container.querySelector("table")) {
        setCursorState(null, "none");
        return;
      }

      const rect = container.getBoundingClientRect();
      if (clientY > rect.bottom - 18) {
        setCursorState(container, "none");
        return;
      }

      if (target.closest(INTERACTIVE_SELECTOR) || target.closest(".cursor-pointer")) {
        setCursorState(container, "none");
        return;
      }

      const overText = isPointOverText(clientX, clientY);
      setCursorState(container, overText ? "text" : "grab");
    };

    const scheduleHoverCursor = (e) => {
      // Đang giữ nút chuột (ví dụ đang kéo bôi đen text) -> bỏ qua hoàn toàn
      if (e.buttons !== 0) return;
      pendingPointer = {
        target: e.target,
        clientX: e.clientX,
        clientY: e.clientY,
      };
      if (cursorRafId == null) {
        cursorRafId = requestAnimationFrame(flushHoverCursor);
      }
    };

    const handleMouseDown = (e) => {
      if (e.button !== 0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const target = e.target;
      if (!target || typeof target.closest !== "function") return;
      if (target.closest(INTERACTIVE_SELECTOR)) return;

      const container = target.closest(".overflow-x-auto");
      if (!container || !container.querySelector("table")) return;
      if (container.scrollWidth <= container.clientWidth + 2) return;

      const rect = container.getBoundingClientRect();
      if (e.clientY > rect.bottom - 18) return;

      // Nhấn trực tiếp trên chữ -> để trình duyệt bôi đen văn bản tự nhiên
      if (isPointOverText(e.clientX, e.clientY)) return;

      if (target.tagName === "IMG") {
        e.preventDefault();
      }

      pan.container = container;
      pan.startX = e.clientX;
      pan.startY = e.clientY;
      pan.startScrollLeft = container.scrollLeft;
      pan.active = false;
    };

    const handleMouseMove = (e) => {
      if (!pan.container) {
        scheduleHoverCursor(e);
        return;
      }

      const dx = e.clientX - pan.startX;
      const dy = e.clientY - pan.startY;

      if (!pan.active) {
        if (Math.abs(dx) > DRAG_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy)) {
          pan.active = true;
          document.body.classList.add("is-table-panning");
          pan.container.classList.add("is-table-panning");
          window.getSelection?.()?.removeAllRanges?.();
        } else if (Math.abs(dy) > DRAG_THRESHOLD_PX * 2 && Math.abs(dy) > Math.abs(dx)) {
          pan.container = null;
          return;
        } else {
          return;
        }
      }

      e.preventDefault();
      claimScrollOwner("table");
      pan.container.scrollLeft = pan.startScrollLeft - dx;
    };

    const stopPan = () => {
      if (!pan.container) return;
      if (pan.active) {
        suppressClickUntil = Date.now() + 250;
      }
      document.body.classList.remove("is-table-panning");
      pan.container.classList.remove("is-table-panning");
      pan.container = null;
      pan.active = false;
    };

    const handleClickCapture = (e) => {
      if (Date.now() < suppressClickUntil) {
        e.preventDefault();
        e.stopPropagation();
        suppressClickUntil = 0;
      }
    };

    const barEl = floatingBarRef.current;
    const scrollHost = document.getElementById(scrollContainerId);

    barEl?.addEventListener("pointerdown", handleBarPointerDown);
    barEl?.addEventListener("scroll", handleBarScroll, { passive: true });
    document.addEventListener("scroll", handleAnyScroll, true);
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("pointerup", handleGlobalPointerRelease);
    window.addEventListener("pointercancel", handleGlobalPointerRelease);
    window.addEventListener("blur", handleGlobalPointerRelease);
    document.addEventListener("wheel", handleWheel, { passive: false });
    document.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", stopPan);
    window.addEventListener("blur", stopPan);
    document.addEventListener("click", handleClickCapture, true);
    scrollHost?.addEventListener("transitionend", scheduleUpdate);

    const mutationObserver = new MutationObserver(scheduleUpdate);
    mutationObserver.observe(scrollHost || document.body, {
      childList: true,
      subtree: true,
    });

    let resizeObserver = null;
    if (typeof ResizeObserver !== "undefined" && scrollHost) {
      resizeObserver = new ResizeObserver(scheduleUpdate);
      resizeObserver.observe(scrollHost);
    }

    scheduleUpdate();
    const t1 = setTimeout(scheduleUpdate, 350);

    return () => {
      if (rafId != null) cancelAnimationFrame(rafId);
      if (cursorRafId != null) cancelAnimationFrame(cursorRafId);
      if (ownerReleaseTimer) clearTimeout(ownerReleaseTimer);
      clearTimeout(t1);
      stopPan();
      setCursorState(null, "none");
      barEl?.removeEventListener("pointerdown", handleBarPointerDown);
      barEl?.removeEventListener("scroll", handleBarScroll);
      document.removeEventListener("scroll", handleAnyScroll, true);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("pointerup", handleGlobalPointerRelease);
      window.removeEventListener("pointercancel", handleGlobalPointerRelease);
      window.removeEventListener("blur", handleGlobalPointerRelease);
      document.removeEventListener("wheel", handleWheel);
      document.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", stopPan);
      window.removeEventListener("blur", stopPan);
      document.removeEventListener("click", handleClickCapture, true);
      scrollHost?.removeEventListener("transitionend", scheduleUpdate);
      mutationObserver.disconnect();
      resizeObserver?.disconnect();
    };
  }, [pathname, scrollContainerId]);

  return (
    <div
      ref={floatingBarRef}
      className="global-floating-table-scrollbar"
      style={{ display: "none" }}
      aria-label="Thanh cuộn ngang bảng"
      title="Kéo thanh trượt hoặc giữ chuột kéo tại vùng trống trên bảng để xem các cột bên phải"
    >
      <div ref={floatingInnerRef} style={{ height: "1px" }} />
    </div>
  );
}

export default GlobalTableScrollEnhancer;
