const DEFAULT_TTL_MS = 5 * 60 * 1000;
const cacheStore = new Map();
const inFlightStore = new Map();

/**
 * Lấy dữ liệu danh mục từ cache bộ nhớ (TTL mặc định 5 phút)
 * và gộp các request trùng nhau đang chạy.
 */
export const getCachedReference = async (key, fetcher, ttlMs = DEFAULT_TTL_MS) => {
  const now = Date.now();
  const cached = cacheStore.get(key);
  if (cached && cached.expiresAt > now) {
    return cached.value;
  }

  if (inFlightStore.has(key)) {
    return inFlightStore.get(key);
  }

  const promise = Promise.resolve()
    .then(fetcher)
    .then((value) => {
      cacheStore.set(key, {
        value,
        expiresAt: Date.now() + ttlMs,
      });
      return value;
    })
    .finally(() => {
      inFlightStore.delete(key);
    });

  inFlightStore.set(key, promise);
  return promise;
};

export const invalidateReferenceCache = (key) => {
  if (key === undefined) {
    cacheStore.clear();
    return;
  }
  cacheStore.delete(key);
};
