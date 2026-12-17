const prefix = 'fastfood-miniapp:';
export const nativeStorage = {
  get<T>(key: string, fallback: T): T {
    try { const raw = globalThis.localStorage?.getItem(prefix + key); return raw ? JSON.parse(raw) as T : fallback; } catch { return fallback; }
  },
  remove(key: string) { try { globalThis.localStorage?.removeItem(prefix + key); } catch { /* storage unavailable */ } },
  set(key: string, value: unknown) { try { globalThis.localStorage?.setItem(prefix + key, JSON.stringify(value)); } catch { /* storage unavailable in preview */ } },
};
