/** Counts what the debug overlays hold, so that leaks can be seen. */

/** What the overlays that are on hold right now. */
export interface WarVideoDebugResources {
  overlays: number;
  timers: number;
  listeners: number;
  observers: number;
  controllers: number;
  nodes: number;
}

export type DebugResourceKind = keyof WarVideoDebugResources;

const live: WarVideoDebugResources = {
  overlays: 0,
  timers: 0,
  listeners: 0,
  observers: 0,
  controllers: 0,
  nodes: 0,
};

/** The things one overlay holds; `release` gives them all back. */
export interface DebugLedger {
  track(kind: DebugResourceKind, dispose: () => void): void;
  release(): void;
}

/** A ledger for one overlay. */
export function createLedger(): DebugLedger {
  const held: (() => void)[] = [];
  return {
    track(kind, dispose) {
      live[kind] += 1;
      held.push(() => {
        live[kind] -= 1;
        dispose();
      });
    },
    release() {
      for (const dispose of held.splice(0).reverse()) dispose();
    },
  };
}

/** The resources of every overlay that is on; all zero when none is. */
export function getDebugResources(): WarVideoDebugResources {
  return { ...live };
}
