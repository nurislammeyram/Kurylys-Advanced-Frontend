export interface StoredValue<T> {
  read(): T;
  write(value: T): void;
  clear(): void;
}

/** One typed localStorage key. Broken or blocked storage falls back to the default value. */
export function createStoredValue<T>(key: string, fallback: T): StoredValue<T> {
  return {
    read() {
      try {
        const raw = localStorage.getItem(key);
        return raw === null ? fallback : (JSON.parse(raw) as T);
      } catch {
        return fallback;
      }
    },
    write(value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // Storage is full or blocked: the app keeps working without persistence.
      }
    },
    clear() {
      try {
        localStorage.removeItem(key);
      } catch {
        // See write().
      }
    },
  };
}
