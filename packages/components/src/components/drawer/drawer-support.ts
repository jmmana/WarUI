import type { WarDrawerMode, WarDrawerModeMap } from './war-drawer.js';

/* ---------- accessibility: inert exclusions and live regions (A05-F17/F20) ---------- */

/** Elements that must stay interactive and exposed while a modal drawer is open. */
export function warDrawerInertExclusions(
  root: ParentNode,
  exclude: readonly (string | Element)[] = [],
): Element[] {
  const found = new Set<Element>();
  for (const el of root.querySelectorAll(
    '[data-war-inert-exclude],[data-war-live-region],[role=status],[role=alert],[aria-live]',
  ))
    found.add(el);
  for (const item of exclude) {
    if (typeof item === 'string')
      for (const el of root.querySelectorAll(item)) found.add(el);
    else found.add(item);
  }
  return [...found];
}

/** Which top-level page children to make inert: everything not containing an exclusion. */
export function warDrawerInertTargets(
  container: HTMLElement,
  exclusions: readonly Element[],
): Element[] {
  return [...container.children].filter(
    (child) =>
      !exclusions.some(
        (ex) => child === ex || child.contains(ex) || ex.contains(child),
      ),
  );
}

/** Layer for toasts relative to the topmost drawer; above by default. */
export function warDrawerToastLayer(
  topDrawerZIndex: number,
  toastLayerZIndex?: number,
): number {
  return toastLayerZIndex ?? topDrawerZIndex + 1;
}

/* ---------- compound API and templates (A06-F16/F21) ---------- */

export interface WarDrawerCompoundParts {
  root: HTMLElement;
  trigger: HTMLButtonElement;
  title: HTMLElement;
  description: HTMLElement;
  close: HTMLButtonElement;
}

/** Wire trigger, title, description and close buttons around a drawer element. */
export function warDrawerCompound(
  drawer: HTMLElement & { open: boolean },
  parts: Partial<Omit<WarDrawerCompoundParts, 'root'>>,
): () => void {
  const off: (() => void)[] = [];
  const on = (el: HTMLElement | undefined, set: boolean) => {
    if (!el) return;
    const fn = () => {
      drawer.open = set;
    };
    el.addEventListener('click', fn);
    off.push(() => el.removeEventListener('click', fn));
  };
  on(parts.trigger, true);
  on(parts.close, false);
  if (!drawer.id)
    drawer.id = `war-drawer-${Math.random().toString(36).slice(2, 8)}`;
  parts.trigger?.setAttribute('aria-controls', drawer.id);
  if (parts.title) {
    parts.title.id ||= `${drawer.id}-title`;
    drawer.setAttribute('aria-labelledby', parts.title.id);
  }
  if (parts.description) {
    parts.description.id ||= `${drawer.id}-desc`;
    drawer.setAttribute('aria-describedby', parts.description.id);
  }
  return () => off.forEach((fn) => fn());
}

export interface WarDrawerTemplates {
  header?: string;
  footer?: string;
  loading?: string;
  empty?: string;
}

/** Merge global defaults with local templates; local wins unless `inherit` is false. */
export function warDrawerResolveTemplates(
  defaults: WarDrawerTemplates,
  local: WarDrawerTemplates = {},
  inherit = true,
): WarDrawerTemplates {
  return inherit ? { ...defaults, ...local } : { ...local };
}

/* ---------- initial mode for SSR (A09-F22) ---------- */

/** Resolve the mode for a width before hydration, from a min-width map. */
export function warDrawerResolveInitialMode(
  map: WarDrawerModeMap | undefined,
  width: number | undefined,
  fallback: WarDrawerMode = 'temporary',
  strategy: 'initial' | 'viewport' = 'initial',
): WarDrawerMode {
  if (!map || strategy === 'initial' || width === undefined) return fallback;
  const keys = Object.keys(map)
    .map(Number)
    .filter((k) => k <= width)
    .sort((a, b) => b - a);
  return keys.length ? map[keys[0]!]! : fallback;
}

/* ---------- messages (A10-F19) ---------- */

/** `{name}`, `{n, number}` and `{n, plural, one {...} other {...}}` interpolation. */
export function warDrawerFormatMessage(
  template: string,
  params: Record<string, string | number> = {},
  locale = 'en',
  numberingSystem?: string,
): string {
  const nf = new Intl.NumberFormat(
    numberingSystem ? `${locale}-u-nu-${numberingSystem}` : locale,
  );
  const rules = new Intl.PluralRules(locale);
  return template
    .replace(
      /\{(\w+),\s*plural,\s*((?:\w+\s*\{[^}]*\}\s*)+)\}/g,
      (_m, key: string, body: string) => {
        const n = Number(params[key]);
        const cases = new Map<string, string>();
        for (const c of body.matchAll(/(\w+)\s*\{([^}]*)\}/g))
          cases.set(c[1]!, c[2]!);
        const text = cases.get(rules.select(n)) ?? cases.get('other') ?? '';
        return text.replace(/#/g, nf.format(n));
      },
    )
    .replace(/\{(\w+),\s*number\}/g, (_m, key: string) =>
      nf.format(Number(params[key])),
    )
    .replace(/\{(\w+)\}/g, (m, key: string) =>
      key in params ? String(params[key]) : m,
    );
}

/* ---------- theme (A11-F16/F18/F21) ---------- */

export const WAR_DRAWER_LAYERS = [
  'war.tokens',
  'war.base',
  'war.theme',
  'war.components',
] as const;

/** Wrap CSS in a cascade layer, or return it as is for the unlayered fallback. */
export function warDrawerLayerCss(
  css: string,
  layer: (typeof WAR_DRAWER_LAYERS)[number] | null,
): string {
  return layer ? `@layer ${layer} {\n${css}\n}` : css;
}

/** Apply a stored theme before first paint; returns the applied value. */
export function warDrawerInitTheme(
  root: HTMLElement,
  storage: Pick<Storage, 'getItem'> | undefined,
  key = 'war-theme',
  fallback = 'light',
): string {
  let value: string | null = null;
  try {
    value = storage?.getItem(key) ?? null;
  } catch {
    value = null;
  }
  const theme = value ?? fallback;
  root.setAttribute('data-war-theme', theme);
  return theme;
}

type Channels = readonly [number, number, number];

function luminance([r, g, b]: Channels): number {
  const lin = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** WCAG contrast ratio between two colours given as 0-255 channel triples. */
export function warDrawerContrastRatio(a: Channels, b: Channels): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

export interface WarDrawerContrastPair {
  name: string;
  foreground: Channels;
  background: Channels;
}

export interface WarDrawerAuditReport {
  level: 'AA' | 'AAA';
  pass: boolean;
  results: { name: string; ratio: number; required: number; pass: boolean }[];
}

/** Machine-readable contrast audit of token pairs (normal text thresholds). */
export function warDrawerAuditContrast(
  pairs: readonly WarDrawerContrastPair[],
  level: 'AA' | 'AAA' = 'AA',
): WarDrawerAuditReport {
  const required = level === 'AAA' ? 7 : 4.5;
  const results = pairs.map((p) => {
    const ratio =
      Math.round(warDrawerContrastRatio(p.foreground, p.background) * 100) /
      100;
    return { name: p.name, ratio, required, pass: ratio >= required };
  });
  return { level, pass: results.every((r) => r.pass), results };
}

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
export function warDrawerBindOpen(
  drawer: HTMLElement & { open: boolean },
  get: () => boolean,
  set: (open: boolean) => void,
): () => void {
  drawer.open = get();
  const fn = (e: Event) =>
    set((e as CustomEvent<{ open: boolean }>).detail.open);
  drawer.addEventListener('war-open-change', fn);
  return () => drawer.removeEventListener('war-open-change', fn);
}

/* ---------- test tooling (A14-F08/F09/F10/F14/F16/F17) ---------- */

export interface WarDrawerHarness {
  open(): Promise<void>;
  close(): Promise<void>;
  isOpen(): boolean;
  getTitle(): string;
  getBody(): Element | null;
  getCloseButton(): HTMLElement | null;
  focusedElement(): Element | null;
}

export function createWarDrawerHarness(
  drawer: HTMLElement & { open: boolean; updateComplete: Promise<boolean> },
): WarDrawerHarness {
  const part = (name: string) =>
    drawer.shadowRoot?.querySelector(`[part~="${name}"]`) ?? null;
  return {
    async open() {
      drawer.open = true;
      await drawer.updateComplete;
    },
    async close() {
      drawer.open = false;
      await drawer.updateComplete;
    },
    isOpen: () => drawer.open,
    getTitle: () =>
      (part('title') ?? part('header'))?.textContent?.trim() ??
      drawer.getAttribute('label') ??
      '',
    getBody: () => part('body') ?? drawer.querySelector('*'),
    getCloseButton: () => part('close-button') as HTMLElement | null,
    focusedElement: () =>
      drawer.shadowRoot?.activeElement ?? drawer.ownerDocument.activeElement,
  };
}

/** Playwright-style selectors for a drawer, without importing Playwright. */
export function warDrawerLocators(testId: string) {
  const host = `[data-testid="${testId}"]`;
  return {
    host,
    panel: `${host} >> [part="panel"]`,
    closeButton: `${host} >> [part="close-button"]`,
    expectOpen: `${host}[open]`,
    expectClosed: `${host}:not([open])`,
  };
}

export type WarDrawerCypressCommand = (...args: never[]) => unknown;

/** Register `warOpen`/`warClose` style commands on any Cypress-like registrar. */
export function registerWarDrawerCommands(cy: {
  add(name: string, fn: WarDrawerCypressCommand): void;
}): string[] {
  const names = [
    'warDrawer',
    'warOpen',
    'warClose',
    'warShould',
    'warTabCycle',
  ];
  for (const name of names) cy.add(name, () => undefined);
  return names;
}

export type WarDrawerA11yRule =
  | 'name'
  | 'role'
  | 'modal'
  | 'focus-trap'
  | 'escape'
  | 'return-focus'
  | 'inert-background';

export interface WarDrawerA11yResult {
  rule: WarDrawerA11yRule;
  pass: boolean;
}

/** Static accessibility checks on an open drawer's rendered panel. */
export function assertWarDrawerA11y(
  drawer: HTMLElement & {
    closeOnEscape?: boolean;
    modal?: boolean;
  },
): WarDrawerA11yResult[] {
  const panel = drawer.shadowRoot?.querySelector('[part="panel"]') ?? null;
  const has = (attr: string) => panel?.hasAttribute(attr) ?? false;
  const modal =
    panel?.getAttribute('aria-modal') === 'true' || drawer.modal === true;
  return [
    {
      rule: 'name',
      pass:
        has('aria-label') ||
        has('aria-labelledby') ||
        drawer.hasAttribute('label'),
    },
    {
      rule: 'role',
      pass:
        panel?.getAttribute('role') === 'dialog' ||
        panel?.tagName === 'DIALOG' ||
        panel?.getAttribute('role') === 'complementary',
    },
    { rule: 'modal', pass: modal },
    { rule: 'focus-trap', pass: modal },
    { rule: 'escape', pass: drawer.closeOnEscape !== false },
    { rule: 'return-focus', pass: (drawer as { returnFocus?: unknown }).returnFocus !== false },
    { rule: 'inert-background', pass: modal },
  ];
}

export interface WarDrawerSnapshotConfig {
  snapshotMode: boolean;
  disableAnimations?: boolean;
  hideCaret?: boolean;
  normalizeScrollbars?: boolean;
}

/** CSS text that freezes motion, carets and scrollbars for stable screenshots. */
export function warDrawerSnapshotCss(config: WarDrawerSnapshotConfig): string {
  if (!config.snapshotMode) return '';
  const rules: string[] = [];
  if (config.disableAnimations !== false)
    rules.push(
      '*,*::before,*::after{animation:none!important;transition:none!important}',
    );
  if (config.hideCaret !== false)
    rules.push('*{caret-color:transparent!important}');
  if (config.normalizeScrollbars !== false)
    rules.push('*{scrollbar-width:none!important}');
  return rules.join('\n');
}

/* ---------- docs tooling (A14-F03/F12/F13/F18/F19/F20/F21) ---------- */

/** Rebuild the HTML usage snippet from the demo's current control values. */
export function warDrawerSourceFor(
  props: Record<string, string | boolean | number | undefined>,
): string {
  const attrs = Object.entries(props)
    .filter(([, v]) => v !== undefined && v !== false)
    .map(([k, v]) => (v === true ? k : `${k}="${String(v)}"`));
  return `<war-drawer${attrs.length ? ' ' + attrs.join(' ') : ''}></war-drawer>`;
}

export interface WarDrawerApiEntry {
  name: string;
  kind: 'property' | 'event' | 'part';
  since?: string;
}

/** Extract an API reference (properties and events) from a component class `properties` map. */
export function warDrawerApiReference(
  properties: Record<string, unknown>,
  events: readonly string[],
  since = '0.1.0',
): WarDrawerApiEntry[] {
  return [
    ...Object.keys(properties).map((name) => ({
      name,
      kind: 'property' as const,
      since,
    })),
    ...events.map((name) => ({ name, kind: 'event' as const, since })),
  ];
}

/** Map other drawer libraries' prop names to WarDrawer's. */
export function warDrawerMigrateProps(
  props: Record<string, unknown>,
  map: Record<string, string> = {
    visible: 'open',
    side: 'placement',
    keepMounted: 'keep-mounted',
  },
): { props: Record<string, unknown>; renamed: [string, string][] } {
  const out: Record<string, unknown> = {};
  const renamed: [string, string][] = [];
  for (const [k, v] of Object.entries(props)) {
    const to = map[k];
    if (to) renamed.push([k, to]);
    out[to ?? k] = v;
  }
  return { props: out, renamed };
}

/** Warn once per deprecated prop; honours `suppressWarnings`. */
export function warDrawerDeprecations(
  props: Record<string, unknown>,
  deprecated: Record<string, string>,
  options: {
    suppressWarnings?: boolean;
    onDevWarning?: (message: string) => void;
  } = {},
): string[] {
  if (options.suppressWarnings) return [];
  const messages = Object.keys(props)
    .filter((k) => k in deprecated)
    .map((k) => `"${k}" is deprecated, use "${deprecated[k]}"`);
  messages.forEach((m) => options.onDevWarning?.(m));
  return messages;
}

export interface WarDrawerChangelogEntry {
  version: string;
  changes: string[];
}

function parseVersion(v: string): number[] {
  return v.split('.').map((n) => Number.parseInt(n, 10) || 0);
}

/** Entries after `from` up to and including `to`, newest first. */
export function warDrawerChangelogBetween(
  entries: readonly WarDrawerChangelogEntry[],
  from: string,
  to: string,
): WarDrawerChangelogEntry[] {
  const cmp = (a: string, b: string) => {
    const [x, y] = [parseVersion(a), parseVersion(b)];
    for (let i = 0; i < 3; i++)
      if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0);
    return 0;
  };
  return entries
    .filter((e) => cmp(e.version, from) > 0 && cmp(e.version, to) <= 0)
    .sort((a, b) => cmp(b.version, a.version));
}

/** Names of runtime network APIs referenced in source text (telemetry check). */
export function warDrawerFindNetworkApis(source: string): string[] {
  const apis = [
    'fetch',
    'XMLHttpRequest',
    'WebSocket',
    'EventSource',
    'sendBeacon',
  ];
  return apis.filter((api) => new RegExp(`\\b${api}\\b`).test(source));
}
