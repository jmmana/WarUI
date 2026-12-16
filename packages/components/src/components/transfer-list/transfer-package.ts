/**
 * Distribution layer of the transfer list: a framework-agnostic core with SSR,
 * adapter bindings and the audits that guard packaging (all pure functions).
 */
export type TransferCoreKey = string | number;
export interface TransferItem<TItem = Record<string, unknown>> {
  item: TItem;
  key: TransferCoreKey;
  label: string;
}
/** Property names of TItem whose values are string or number. */
export type TransferRowKey<TItem> =
  | {
      [K in keyof TItem]: TItem[K] extends string | number ? K : never;
    }[keyof TItem]
  | ((item: TItem) => TransferCoreKey);

export interface TransferCoreOptions<TItem> {
  dataSource: readonly TItem[];
  targetKeys?: readonly TransferCoreKey[];
  rowKey?: TransferRowKey<TItem>;
  labelKey?: keyof TItem;
  idPrefix?: string;
  renderItem?: (item: TItem) => string;
  onValueChange?: (
    keys: TransferCoreKey[],
    direction: 'right' | 'left',
    moved: TransferCoreKey[],
  ) => void;
  onSelectChange?: (
    source: TransferCoreKey[],
    target: TransferCoreKey[],
  ) => void;
  onHydrated?: () => void;
  dev?: boolean;
}
export interface TransferCoreState {
  targetKeys: TransferCoreKey[];
  selected: { source: TransferCoreKey[]; target: TransferCoreKey[] };
}
export interface TransferCoreModule {
  name: string;
  setup?(core: TransferCore<never>): void;
}
export interface TransferCore<TItem> {
  mount(element: Element): void;
  destroy(): void;
  setOptions(next: Partial<TransferCoreOptions<TItem>>): void;
  getState(): TransferCoreState;
  subscribe(fn: (state: TransferCoreState) => void): () => void;
  registerModule(module: TransferCoreModule): void;
  hasModule(name: string): boolean;
  moveSelected(from: 'source' | 'target'): void;
  toggle(side: 'source' | 'target', key: TransferCoreKey): void;
  setTargetKeys(keys: readonly TransferCoreKey[]): void;
  readonly mounted: boolean;
}

export const transferIsServer = (): boolean => typeof document === 'undefined';
const esc = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function keyOf<TItem>(
  item: TItem,
  rowKey: TransferRowKey<TItem> | undefined,
  dev: boolean,
  seen: Set<TransferCoreKey>,
): TransferCoreKey {
  const raw =
    typeof rowKey === 'function'
      ? rowKey(item)
      : ((item as Record<string, unknown>)[
          String(rowKey ?? 'key')
        ] as TransferCoreKey);
  if (dev && (raw === undefined || raw === null || seen.has(raw)))
    console.warn(
      `war-transfer-list: invalid or duplicate row key "${String(raw)}"`,
    );
  seen.add(raw);
  return raw;
}
function labelOf<TItem>(item: TItem, o: TransferCoreOptions<TItem>): string {
  if (o.renderItem) return o.renderItem(item);
  const v = (item as Record<string, unknown>)[String(o.labelKey ?? 'label')];
  return typeof v === 'string' || typeof v === 'number' ? String(v) : '';
}

/** Server-safe markup: every label, the ARIA roles and deterministic ids. */
export function renderTransferListToString<TItem>(
  options: TransferCoreOptions<TItem>,
  state: TransferCoreState = {
    targetKeys: [...(options.targetKeys ?? [])],
    selected: { source: [], target: [] },
  },
): string {
  const prefix = options.idPrefix ?? 'war-tl';
  const seen = new Set<TransferCoreKey>();
  const rows = options.dataSource.map((item) => ({
    key: keyOf(item, options.rowKey, options.dev === true, seen),
    label: labelOf(item, options),
  }));
  const pane = (side: 'source' | 'target'): string => {
    const own = rows.filter(
      (r) => state.targetKeys.includes(r.key) === (side === 'target'),
    );
    const title = side === 'source' ? 'Available' : 'Chosen';
    return `<section data-side="${side}" role="group" aria-labelledby="${prefix}-${side}-title"><h3 id="${prefix}-${side}-title">${title} (${own.length})</h3><ul id="${prefix}-${side}-list" role="listbox" aria-multiselectable="true" aria-labelledby="${prefix}-${side}-title">${own
      .map(
        (r) =>
          `<li id="${prefix}-${side}-${esc(String(r.key))}" role="option" data-key="${esc(String(r.key))}" aria-selected="${state.selected[side].includes(r.key)}">${esc(r.label)}</li>`,
      )
      .join('')}</ul></section>`;
  };
  return `<div role="group" data-war-transfer-core>${pane('source')}<div data-ops><button type="button" data-move="right" aria-label="Move selected to the right">&gt;</button><button type="button" data-move="left" aria-label="Move selected to the left">&lt;</button></div>${pane('target')}</div>`;
}

export function createTransferListCore<TItem>(
  initial: TransferCoreOptions<TItem>,
): TransferCore<TItem> {
  let options = { ...initial };
  let state: TransferCoreState = {
    targetKeys: [...(options.targetKeys ?? [])],
    selected: { source: [], target: [] },
  };
  let root: Element | undefined;
  const subs = new Set<(s: TransferCoreState) => void>();
  const modules = new Map<string, TransferCoreModule>();
  const snapshot = (): TransferCoreState => ({
    targetKeys: [...state.targetKeys],
    selected: {
      source: [...state.selected.source],
      target: [...state.selected.target],
    },
  });
  const paint = (): void => {
    if (root) root.innerHTML = renderTransferListToString(options, state);
  };
  const publish = (): void => {
    paint();
    for (const fn of subs) fn(snapshot());
  };
  const onClick = (e: Event): void => {
    const t = e.target as Element | null;
    const li = t?.closest?.('li[data-key]');
    if (li) {
      const side = li.closest('[data-side]')?.getAttribute('data-side') as
        'source' | 'target';
      const raw = li.getAttribute('data-key') ?? '';
      const key = options.dataSource
        .map((i) => keyOf(i, options.rowKey, false, new Set()))
        .find((k) => String(k) === raw);
      if (key !== undefined) core.toggle(side, key);
      return;
    }
    const btn = t?.closest?.('button[data-move]');
    if (btn)
      core.moveSelected(
        btn.getAttribute('data-move') === 'right' ? 'source' : 'target',
      );
  };
  const core: TransferCore<TItem> = {
    get mounted() {
      return root !== undefined;
    },
    mount(element) {
      if (root) core.destroy();
      root = element;
      paint();
      element.addEventListener('click', onClick);
      options.onHydrated?.();
    },
    destroy() {
      root?.removeEventListener('click', onClick);
      if (root) root.innerHTML = '';
      root = undefined;
    },
    setOptions(next) {
      options = { ...options, ...next };
      if (next.targetKeys)
        state = { ...state, targetKeys: [...next.targetKeys] };
      publish();
    },
    getState: snapshot,
    subscribe(fn) {
      subs.add(fn);
      return () => subs.delete(fn);
    },
    registerModule(m) {
      modules.set(m.name, m);
      m.setup?.(core as unknown as TransferCore<never>);
    },
    hasModule: (name) => modules.has(name),
    toggle(side, key) {
      const cur = state.selected[side];
      state.selected = {
        ...state.selected,
        [side]: cur.includes(key)
          ? cur.filter((k) => k !== key)
          : [...cur, key],
      };
      options.onSelectChange?.(
        [...state.selected.source],
        [...state.selected.target],
      );
      publish();
    },
    moveSelected(from) {
      const moved = [...state.selected[from]];
      if (!moved.length) return;
      state = {
        targetKeys:
          from === 'source'
            ? [...state.targetKeys, ...moved]
            : state.targetKeys.filter((k) => !moved.includes(k)),
        selected: { ...state.selected, [from]: [] },
      };
      options.onValueChange?.(
        [...state.targetKeys],
        from === 'source' ? 'right' : 'left',
        moved,
      );
      publish();
    },
    setTargetKeys(keys) {
      state = { ...state, targetKeys: [...keys] };
      publish();
    },
  };
  return core;
}

/** Keeps exactly one live instance across StrictMode style mount, unmount, remount. */
export function transferInstanceTracker<T>(
  create: () => T,
  destroy: (instance: T) => void,
) {
  let current: T | undefined;
  let holders = 0;
  return {
    acquire(): () => void {
      holders++;
      current ??= create();
      let released = false;
      return () => {
        if (released) return;
        released = true;
        holders--;
        if (holders === 0 && current !== undefined) {
          destroy(current);
          current = undefined;
        }
      };
    },
    get active(): number {
      return current === undefined ? 0 : 1;
    },
    get instance(): T | undefined {
      return current;
    },
  };
}

/** v-model:targetKeys style binding: every change emits a fresh array. */
export function transferVModel<TItem>(
  core: TransferCore<TItem>,
  emit: (event: string, ...args: unknown[]) => void,
): () => void {
  let last = core.getState();
  return core.subscribe((s) => {
    if (s.targetKeys.join() !== last.targetKeys.join())
      emit('update:targetKeys', [...s.targetKeys]);
    if (
      s.selected.source.join() !== last.selected.source.join() ||
      s.selected.target.join() !== last.selected.target.join()
    )
      emit('selectChange', [...s.selected.source], [...s.selected.target]);
    last = s;
  });
}

/** The four ControlValueAccessor methods of the Angular adapter. */
export function transferValueAccessor<TItem>(core: TransferCore<TItem>) {
  let onValueChange: (v: TransferCoreKey[]) => void = () => undefined;
  let onTouched: () => void = () => undefined;
  let disabled = false;
  core.subscribe((s) => onValueChange([...s.targetKeys]));
  return {
    writeValue: (v: readonly TransferCoreKey[] | null) =>
      core.setTargetKeys(v ?? []),
    registerOnChange: (fn: (v: TransferCoreKey[]) => void) => {
      onValueChange = fn;
    },
    registerOnTouched: (fn: () => void) => {
      onTouched = fn;
    },
    setDisabledState: (d: boolean) => {
      disabled = d;
    },
    touch: () => onTouched(),
    get disabled() {
      return disabled;
    },
  };
}

/** bind:targetKeys for Svelte: both directions settle synchronously. */
export function transferBind<TItem>(
  core: TransferCore<TItem>,
  host: { get(): readonly TransferCoreKey[]; set(v: TransferCoreKey[]): void },
): () => void {
  core.setTargetKeys(host.get());
  return core.subscribe((s) => {
    if (s.targetKeys.join() !== host.get().join()) host.set([...s.targetKeys]);
  });
}

/** Solid style component: the body runs once, props are read through getters. */
export function transferSolidComponent<P extends Record<string, unknown>>(
  body: (read: <K extends keyof P>(key: K) => P[K]) => void,
) {
  let runs = 0;
  return (props: P) => {
    runs++;
    if (runs === 1) body((key) => props[key]);
    return { runs: () => runs };
  };
}

export function defineWarTransferList(
  tagName = 'war-transfer-list',
  registry: Pick<CustomElementRegistry, 'get' | 'define'> = customElements,
  base: CustomElementConstructor = customElements.get(
    'war-transfer-list',
  ) as CustomElementConstructor,
): boolean {
  if (registry.get(tagName)) return false;
  if (tagName === 'war-transfer-list') return false;
  registry.define(tagName, class extends base {});
  return true;
}

/** The single global the IIFE build adds. */
export function installTransferGlobal(
  target: Record<string, unknown>,
  api: Record<string, unknown>,
): string[] {
  const before = new Set(Object.keys(target));
  const ns = (target['WarUI'] as Record<string, unknown> | undefined) ?? {};
  ns['TransferList'] = api;
  target['WarUI'] = ns;
  return Object.keys(target).filter((k) => !before.has(k));
}
export async function transferSri(content: string): Promise<string> {
  const data = new TextEncoder().encode(content);
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-384', data));
  let bin = '';
  for (const b of hash) bin += String.fromCharCode(b);
  return `sha384-${btoa(bin)}`;
}
export async function transferSriManifest(
  files: Record<string, string>,
): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const [name, text] of Object.entries(files))
    out[name] = await transferSri(text);
  return out;
}

export interface TransferPackageJson {
  dependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  peerDependenciesMeta?: Record<string, { optional?: boolean }>;
  sideEffects?: boolean | string[];
  license?: string;
  exports?: Record<string, string | Record<string, string>>;
}
/** Subpaths missing one of the wanted conditions. */
export function transferExportsCheck(
  pkg: TransferPackageJson,
  wanted: readonly string[] = ['import', 'require', 'types'],
): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const [sub, value] of Object.entries(pkg.exports ?? {})) {
    if (typeof value === 'string') continue;
    const miss = wanted.filter((c) => !(c in value));
    if (miss.length) out[sub] = miss;
  }
  return out;
}
export function transferSideEffectsCheck(
  pkg: TransferPackageJson,
  allowed: RegExp = /\.css$|war-[^/]*\.js$|index\.js$|ssr\.js$|autocomplete(?:-feature-[^/]*)?\.js$|\/(?:features|locales)\/[^/]*\.js$/,
): boolean {
  if (pkg.sideEffects === false) return true;
  return (
    Array.isArray(pkg.sideEffects) &&
    pkg.sideEffects.every((e) => allowed.test(e))
  );
}
export function transferBudgetCheck(
  sizes: Record<string, number>,
  budgets: Record<string, number>,
): string[] {
  return Object.keys(sizes).filter(
    (k) => budgets[k] === undefined || (sizes[k] ?? 0) > (budgets[k] ?? 0),
  );
}
export function transferDependencyAudit(pkg: TransferPackageJson): {
  ok: boolean;
  offenders: string[];
} {
  const offenders = Object.keys(pkg.dependencies ?? {});
  return { ok: offenders.length === 0, offenders };
}
export function transferPeerAudit(
  pkg: TransferPackageJson,
  name: string,
): boolean {
  return (
    name in (pkg.peerDependencies ?? {}) && !(name in (pkg.dependencies ?? {}))
  );
}
export function transferSourceAudit(
  sources: Record<string, string>,
  pattern: RegExp,
): string[] {
  return Object.entries(sources)
    .filter(([, text]) => pattern.test(text))
    .map(([name]) => name);
}
/** Counts network calls made while the callback runs. */
export async function transferNetworkAudit(
  run: () => Promise<void> | void,
): Promise<number> {
  const g = globalThis as unknown as Record<string, unknown>;
  let calls = 0;
  const saved = {
    fetch: g['fetch'],
    beacon: (g['navigator'] as Record<string, unknown> | undefined)?.[
      'sendBeacon'
    ],
    xhr: g['XMLHttpRequest'],
  };
  g['fetch'] = () => {
    calls++;
    return Promise.reject(new Error('network'));
  };
  g['XMLHttpRequest'] = class {
    constructor() {
      calls++;
    }
  };
  const nav = g['navigator'] as Record<string, unknown> | undefined;
  if (nav) nav['sendBeacon'] = () => (calls++, false);
  try {
    await run();
  } finally {
    g['fetch'] = saved.fetch;
    g['XMLHttpRequest'] = saved.xhr;
    if (nav) nav['sendBeacon'] = saved.beacon;
  }
  return calls;
}

export const transferLicenseBanner = (version: string): string =>
  `/*! @warlockcode/warui transfer-list v${version} | SPDX-License-Identifier: Apache-2.0 */`;
export const transferHasBanner = (code: string): boolean =>
  /^\/\*![^]*SPDX-License-Identifier: Apache-2\.0/.test(code);

export type TransferApiReport = Record<string, string>;
/** Members removed or whose signature changed are breaking. */
export function transferApiDiff(
  prev: TransferApiReport,
  next: TransferApiReport,
): { breaking: string[]; added: string[] } {
  return {
    breaking: Object.keys(prev).filter(
      (k) => next[k] === undefined || next[k] !== prev[k],
    ),
    added: Object.keys(next).filter((k) => prev[k] === undefined),
  };
}
const parse = (v: string): [number, number, number] => {
  const [a = 0, b = 0, c = 0] = v.split('.').map(Number);
  return [a, b, c];
};
export function transferSemverGate(
  prev: string,
  next: string,
  diff: { breaking: string[] },
): boolean {
  return diff.breaking.length === 0 || parse(next)[0] > parse(prev)[0];
}
export interface TransferDeprecation {
  name: string;
  since: string;
  removeIn: string;
  replacement?: string;
}
export function transferCanRemove(
  dep: TransferDeprecation,
  version: string,
): boolean {
  const [sm, sn] = parse(dep.since);
  const [vm, vn] = parse(version);
  const [rm] = parse(dep.removeIn);
  return vm >= rm && (vm > sm || vn > sn);
}
/** Deprecation registry per instance; each name warns once. */
export function createTransferDeprecations(
  aliases: Record<string, string>,
  warn: (m: string) => void = (m) => console.warn(m),
) {
  const warned = new Set<string>();
  return {
    resolve(name: string): string {
      const to = aliases[name];
      if (to !== undefined && !warned.has(name)) {
        warned.add(name);
        warn(`war-transfer-list: "${name}" is deprecated, use "${to}"`);
      }
      return to ?? name;
    },
  };
}

/** Adopts the structural sheet without creating style tags unless forced. */
export function transferAdoptStyles(
  root: { adoptedStyleSheets?: CSSStyleSheet[]; append?(n: Node): void },
  cssText: string,
  options: { nonce?: string; doc?: Document } = {},
): 'adopted' | 'tag' {
  const Sheet = (
    globalThis as unknown as { CSSStyleSheet?: new () => CSSStyleSheet }
  ).CSSStyleSheet;
  if (Sheet && root.adoptedStyleSheets) {
    const sheet = new Sheet();
    if ('replaceSync' in sheet) {
      sheet.replaceSync(cssText);
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
      return 'adopted';
    }
  }
  const doc = options.doc ?? document;
  const tag = doc.createElement('style');
  if (options.nonce) tag.setAttribute('nonce', options.nonce);
  tag.textContent = cssText;
  root.append?.(tag);
  return 'tag';
}
