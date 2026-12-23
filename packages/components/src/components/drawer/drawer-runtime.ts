/* ---------- performance and SSR (A12-F07/F09/F15/F16/F17) ---------- */

/** Listener options for scroll/touch handlers: passive unless the handler must cancel. */
export function warDrawerListenerOptions(
  cancels = false,
): AddEventListenerOptions {
  return cancels ? { passive: false } : { passive: true };
}

/** Batch reads before writes within one frame to avoid layout thrash. */
export function warDrawerBatcher(
  schedule: (cb: () => void) => unknown = (cb) =>
    typeof requestAnimationFrame === 'function'
      ? requestAnimationFrame(cb)
      : queueMicrotask(cb),
) {
  const reads: (() => void)[] = [];
  const writes: (() => void)[] = [];
  let queued = false;
  const flush = () => {
    queued = false;
    const r = reads.splice(0);
    const w = writes.splice(0);
    r.forEach((fn) => fn());
    w.forEach((fn) => fn());
  };
  const queue = () => {
    if (queued) return;
    queued = true;
    schedule(flush);
  };
  return {
    measure(fn: () => void) {
      reads.push(fn);
      queue();
    },
    mutate(fn: () => void) {
      writes.push(fn);
      queue();
    },
  };
}

export interface WarDrawerBudgetEntry {
  entry: string;
  bytes: number;
  limit: number;
}

/** Check entry-point sizes against budgets; never loosens limits. */
export function warDrawerCheckBudget(entries: readonly WarDrawerBudgetEntry[]) {
  const failures = entries.filter((e) => e.bytes > e.limit).map((e) => e.entry);
  return { pass: failures.length === 0, failures };
}

/** Resolve the portal target lazily; returns undefined on the server. */
export function warDrawerResolveContainer(
  container: string | HTMLElement | undefined,
  doc: Document | null = typeof document === 'undefined' ? null : document,
  ssrPortal: 'inline' | 'deferred' = 'deferred',
): HTMLElement | undefined | 'inline' {
  if (!doc) return ssrPortal === 'inline' ? 'inline' : undefined;
  if (typeof container === 'string')
    return doc.querySelector<HTMLElement>(container) ?? doc.body;
  return container ?? doc.body;
}

/** Stable, SSR-safe id from a prefix and a counter. */
export function warDrawerSsrId(prefix = 'war-drawer') {
  let n = 0;
  return () => `${prefix}-${++n}`;
}

/* ---------- coordination and conformance (A13-F18/F19/F20/F05/F06) ---------- */

/** Registry coordinating drawers across micro-frontends sharing one page. */
export function warDrawerCoordinator(
  scope: Record<string, unknown>,
  registryKey = 'war-drawer-registry',
  coordination: 'shared' | 'isolated' = 'shared',
) {
  const store =
    coordination === 'shared'
      ? ((scope[registryKey] as Set<string> | undefined) ??= new Set<string>())
      : new Set<string>();
  return {
    open(id: string, onForeignDrawerOpen?: (ids: string[]) => void) {
      const foreign = [...store].filter((x) => x !== id);
      store.add(id);
      if (foreign.length) onForeignDrawerOpen?.(foreign);
    },
    close(id: string) {
      store.delete(id);
    },
    /** Only the first open drawer owns the scroll lock. */
    ownsScrollLock(id: string) {
      return store.values().next().value === id;
    },
    get stack() {
      return [...store];
    },
  };
}

export type WarDrawerCloseReason =
  'escape' | 'backdrop' | 'button' | 'programmatic' | 'initial' | (string & {});

export type WarDrawerOpenChangeEvent = CustomEvent<{
  open: boolean;
  reason: WarDrawerCloseReason;
}>;

export interface WarDrawerAdapterHarness {
  open(): Promise<void> | void;
  close(): Promise<void> | void;
  isOpen(): boolean;
}

export interface WarDrawerConformanceReport {
  pass: boolean;
  checks: { name: string; pass: boolean }[];
}

/** Run the shared open/close checks against any framework adapter. */
export async function warDrawerRunConformance(
  harness: WarDrawerAdapterHarness,
): Promise<WarDrawerConformanceReport> {
  const checks: WarDrawerConformanceReport['checks'] = [];
  checks.push({ name: 'starts-closed', pass: !harness.isOpen() });
  await harness.open();
  checks.push({ name: 'opens', pass: harness.isOpen() });
  await harness.close();
  checks.push({ name: 'closes', pass: !harness.isOpen() });
  return { pass: checks.every((c) => c.pass), checks };
}

/** Two-way `open` binding for adapters (bind:open, signals): returns a disposer. */
function createOpenBinding(
  drawer: HTMLElement & { open: boolean },
  get: () => boolean,
  set: (open: boolean) => void,
): () => void {
  drawer.open = get();
  const fn = (e: Event) => {
    // Nested overlays bubble the same event.
    if (e.target === drawer) set((e as CustomEvent<{ open: boolean }>).detail.open);
  };
  drawer.addEventListener('war-open-change', fn);
  return () => drawer.removeEventListener('war-open-change', fn);
}
// The public name stays; the function follows the verb + object standard.
export { createOpenBinding as warDrawerBindOpen };
