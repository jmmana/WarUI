import { vi } from 'vitest';

export interface FakeMotion {
  /** Runs one frame per timestamp. */
  frames(...times: number[]): void;
  /** Frames requested and not run yet. */
  pending(): number;
  /** Live listeners of the reduced-motion query. */
  listeners(): number;
  setReduced(reduced: boolean): void;
  restore(): void;
}

/** Test double for animation frames and the reduced-motion setting. */
export function fakeMotion(): FakeMotion {
  const queue = new Map<number, FrameRequestCallback>();
  const listeners = new Set<(event: { matches: boolean }) => void>();
  let id = 0;
  let reduced = false;
  vi.stubGlobal('requestAnimationFrame', (run: FrameRequestCallback) => {
    queue.set(++id, run);
    return id;
  });
  vi.stubGlobal('cancelAnimationFrame', (frame: number) => queue.delete(frame));
  const media = vi.spyOn(window, 'matchMedia').mockImplementation(
    () =>
      ({
        get matches() {
          return reduced;
        },
        addEventListener: (_: string, listener: never) =>
          listeners.add(listener),
        removeEventListener: (_: string, listener: never) =>
          listeners.delete(listener),
      }) as unknown as MediaQueryList,
  );
  return {
    frames(...times) {
      for (const time of times) {
        const due = [...queue.values()];
        queue.clear();
        for (const run of due) run(time);
      }
    },
    pending: () => queue.size,
    listeners: () => listeners.size,
    setReduced(next) {
      reduced = next;
      for (const listener of [...listeners]) listener({ matches: next });
    },
    restore() {
      media.mockRestore();
      vi.unstubAllGlobals();
    },
  };
}
