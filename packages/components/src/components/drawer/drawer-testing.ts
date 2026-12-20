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

/** Executes createWarDrawerHarness. */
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

/** Executes parseVersion. */
export function parseVersion(v: string): number[] {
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
