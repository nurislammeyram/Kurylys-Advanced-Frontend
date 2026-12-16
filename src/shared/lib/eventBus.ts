/** The half of the bus that features receive: they can announce events, not listen to others. */
export interface EventEmitter<Events> {
  emit<K extends keyof Events>(name: K, payload: Events[K]): void;
}

export interface EventBus<Events> extends EventEmitter<Events> {
  /** Returns the unsubscribe function, so it can be used directly as an effect cleanup. */
  on<K extends keyof Events>(name: K, listener: (payload: Events[K]) => void): () => void;
}

export function createEventBus<Events>(): EventBus<Events> {
  const listeners = new Map<keyof Events, Set<(payload: never) => void>>();

  return {
    emit(name, payload) {
      listeners.get(name)?.forEach((listener) => listener(payload as never));
    },
    on(name, listener) {
      const group = listeners.get(name) ?? new Set();
      listeners.set(name, group.add(listener));
      return () => group.delete(listener);
    },
  };
}
