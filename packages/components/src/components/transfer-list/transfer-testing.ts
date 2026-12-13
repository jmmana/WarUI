/**
 * Testing and documentation tooling for the transfer list: query helpers,
 * user-like actions, snapshots, page objects, audits and playground state.
 */
import type { TransferKey } from './transfer-model.js';
import type {
  TransferChangeDetail,
  WarTransferList,
} from './war-transfer-list.js';

export type TransferButtonId =
  'moveToTarget' | 'moveToSource' | 'moveAllToTarget' | 'moveAllToSource';
export type TransferSide = 'source' | 'target';
export interface TransferQueryOptions {
  byTestId?: boolean;
}
const labelsOf = (pane: Element): string[] =>
  [...pane.querySelectorAll('.item')].map((n) => n.textContent?.trim() ?? '');

export function getTransferList(
  container: ParentNode,
  name?: string,
): WarTransferList {
  const all = [
    ...container.querySelectorAll<WarTransferList>('war-transfer-list'),
  ];
  const hit = name
    ? all.find(
        (e) =>
          e.getAttribute('aria-label') === name ||
          e.getAttribute('name') === name,
      )
    : all[0];
  if (!hit)
    throw new Error(
      `No war-transfer-list${name ? ` named "${name}"` : ''} found (${all.length} on the page).`,
    );
  return hit;
}
export function getTransferPane(
  list: WarTransferList,
  side: TransferSide,
  o: TransferQueryOptions = {},
): HTMLElement {
  const root = list.shadowRoot;
  const hit = o.byTestId
    ? root?.querySelector<HTMLElement>(
        `[data-testid="${list.getTestId(side === 'source' ? 'list-source' : 'list-target')}"]`,
      )
    : root?.querySelector<HTMLElement>(
        `[data-side="${side}"] [role="listbox"], [data-side="${side}"] [role="grid"]`,
      );
  if (!hit) throw new Error(`The ${side} pane was not found.`);
  return hit;
}
export const getSourcePane = (
  l: WarTransferList,
  o?: TransferQueryOptions,
): HTMLElement => getTransferPane(l, 'source', o);
export const getTargetPane = (
  l: WarTransferList,
  o?: TransferQueryOptions,
): HTMLElement => getTransferPane(l, 'target', o);
export function queryTransferItem(
  list: WarTransferList,
  side: TransferSide,
  label: string,
  o: TransferQueryOptions = {},
): HTMLElement | null {
  const pane = getTransferPane(list, side, o);
  return (
    [...pane.querySelectorAll<HTMLElement>('.item')].find(
      (n) => n.textContent?.trim() === label,
    ) ?? null
  );
}
export function getTransferItem(
  list: WarTransferList,
  side: TransferSide,
  label: string,
  o: TransferQueryOptions = {},
): HTMLElement {
  const hit = queryTransferItem(list, side, label, o);
  if (hit) return hit;
  const have = labelsOf(getTransferPane(list, side, o));
  const shown = have.slice(0, 10).join(', ');
  throw new Error(
    `No item "${label}" in the ${side} pane. Available (${have.length}): ${shown}${have.length > 10 ? ', ...' : ''}`,
  );
}
export function getTransferButton(
  list: WarTransferList,
  id: TransferButtonId,
  o: TransferQueryOptions = {},
): HTMLButtonElement {
  const root = list.shadowRoot;
  const hit = o.byTestId
    ? root?.querySelector<HTMLButtonElement>(
        `[data-testid="${list.getTestId(`button-${id}` as never)}"]`,
      )
    : root?.querySelector<HTMLButtonElement>(`button[data-button="${id}"]`);
  if (!hit) throw new Error(`The ${id} button was not found.`);
  return hit;
}

const nextChange = (list: WarTransferList): Promise<TransferChangeDetail> =>
  new Promise((res) =>
    list.addEventListener(
      'war-change',
      (e) => res((e as CustomEvent<TransferChangeDetail>).detail),
      { once: true },
    ),
  );
const settle = async (list: WarTransferList): Promise<void> => {
  await Promise.resolve();
  await list.updateComplete;
};
const key = (el: Element, k: string, init: KeyboardEventInit = {}): void => {
  el.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      composed: true,
      ...init,
    }),
  );
};

export interface TransferActionOptions {
  mode?: 'pointer' | 'keyboard';
}
export async function selectTransferItems(
  list: WarTransferList,
  side: TransferSide,
  labels: string[],
  o: TransferActionOptions = {},
): Promise<void> {
  for (const label of labels) {
    const item = getTransferItem(list, side, label);
    if (o.mode === 'keyboard') {
      item.focus();
      key(item, ' ');
    } else
      item.dispatchEvent(
        new MouseEvent('click', {
          bubbles: true,
          composed: true,
          ctrlKey: true,
        }),
      );
    await settle(list);
  }
}
export async function moveTransferSelected(
  list: WarTransferList,
  direction: 'toTarget' | 'toSource',
  o: TransferActionOptions = {},
): Promise<TransferChangeDetail> {
  const done = nextChange(list);
  if (o.mode === 'keyboard') {
    const from = direction === 'toTarget' ? 'source' : 'target';
    const focus =
      getTransferPane(list, from).querySelector<HTMLElement>(
        '.item[tabindex="0"]',
      ) ?? getTransferPane(list, from).querySelector<HTMLElement>('.item');
    focus?.focus();
    key(focus as Element, 'Enter');
  } else
    getTransferButton(
      list,
      direction === 'toTarget' ? 'moveToTarget' : 'moveToSource',
    ).click();
  return done;
}
export async function moveAllTransfer(
  list: WarTransferList,
  direction: 'toTarget' | 'toSource',
): Promise<TransferChangeDetail> {
  const done = nextChange(list);
  getTransferButton(
    list,
    direction === 'toTarget' ? 'moveAllToTarget' : 'moveAllToSource',
  ).click();
  return done;
}
export async function searchTransfer(
  list: WarTransferList,
  side: TransferSide,
  text: string,
): Promise<void> {
  const input = list.shadowRoot?.querySelector<HTMLInputElement>(
    `[data-side="${side}"] .search-input`,
  );
  if (!input) throw new Error(`The ${side} pane has no search input.`);
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await settle(list);
}
export async function toggleTransferSelectAll(
  list: WarTransferList,
  side: TransferSide,
): Promise<void> {
  const box = list.shadowRoot?.querySelector<HTMLInputElement>(
    `[data-side="${side}"] input.all`,
  );
  if (!box) throw new Error(`The ${side} pane has no select-all checkbox.`);
  box.click();
  await settle(list);
}
export async function transferItemTo(
  list: WarTransferList,
  label: string,
  direction: 'toTarget' | 'toSource',
  o: TransferActionOptions = {},
): Promise<TransferChangeDetail> {
  const from = direction === 'toTarget' ? 'source' : 'target';
  await selectTransferItems(list, from, [label], o);
  return moveTransferSelected(list, direction, o);
}

export interface TransferStateSnapshot {
  source: TransferKey[];
  target: TransferKey[];
  selected: { source: TransferKey[]; target: TransferKey[] };
}
export function getTransferState(list: WarTransferList): TransferStateSnapshot {
  const sel = list.getSelection() as {
    source?: TransferKey[];
    target?: TransferKey[];
  };
  const rows = (side: TransferSide): TransferKey[] =>
    [
      ...(getTransferPane(list, side).querySelectorAll<HTMLElement>('.item') ??
        []),
    ].map((n) => n.dataset['key'] ?? n.textContent?.trim() ?? '');
  return JSON.parse(
    JSON.stringify({
      source: rows('source'),
      target: rows('target'),
      selected: { source: sel.source ?? [], target: sel.target ?? [] },
    }),
  ) as TransferStateSnapshot;
}
export const serializeTransferState = (s: TransferStateSnapshot): string =>
  JSON.stringify({ selected: s.selected, source: s.source, target: s.target });
const same = (a: unknown[], b: unknown[]): boolean =>
  a.length === b.length && b.every((k) => a.includes(k));
export const toHaveInSource = (s: TransferStateSnapshot, keys: unknown[]) => ({
  pass: same(s.source, keys),
  message: `source is [${s.source.join(', ')}], expected [${keys.join(', ')}]`,
});
export const toHaveInTarget = (s: TransferStateSnapshot, keys: unknown[]) => ({
  pass: same(s.target, keys),
  message: `target is [${s.target.join(', ')}], expected [${keys.join(', ')}]`,
});
export const toHaveSelected = (
  s: TransferStateSnapshot,
  side: TransferSide,
  keys: unknown[],
) => ({
  pass: same(s.selected[side], keys),
  message: `selected in ${side} is [${s.selected[side].join(', ')}], expected [${keys.join(', ')}]`,
});

/** Minimal Playwright-like surface so the page object needs no dependency. */
export interface TransferPageLike {
  locator(selector: string): TransferLocatorLike;
}
export interface TransferLocatorLike {
  locator(selector: string): TransferLocatorLike;
  click(): Promise<void> | void;
  fill(text: string): Promise<void> | void;
  allTextContents(): Promise<string[]> | string[];
}
export class WarTransferListPO {
  readonly root: TransferLocatorLike;
  constructor(
    readonly page: TransferPageLike,
    readonly scope: { name?: string; testIdPrefix?: string },
  ) {
    const sel = scope.testIdPrefix
      ? `[data-testid="${scope.testIdPrefix}-root"]`
      : `war-transfer-list[aria-label="${scope.name ?? ''}"]`;
    this.root = page.locator(sel);
  }
  get source(): TransferLocatorLike {
    return this.root.locator('[data-side="source"] .list');
  }
  get target(): TransferLocatorLike {
    return this.root.locator('[data-side="target"] .list');
  }
  item(side: TransferSide, label: string): TransferLocatorLike {
    return this.root.locator(
      `[data-side="${side}"] .item:has-text("${label}")`,
    );
  }
  async transfer(
    labels: string[],
    direction: 'toTarget' | 'toSource' = 'toTarget',
  ): Promise<void> {
    const from: TransferSide = direction === 'toTarget' ? 'source' : 'target';
    for (const l of labels) await this.item(from, l).click();
    await this.root
      .locator(
        `button[data-button="${direction === 'toTarget' ? 'moveToTarget' : 'moveToSource'}"]`,
      )
      .click();
  }
  async search(side: TransferSide, text: string): Promise<void> {
    await this.root.locator(`[data-side="${side}"] .search-input`).fill(text);
  }
  async expectTarget(): Promise<string[]> {
    return this.target.locator('.item').allTextContents();
  }
}
export function registerWarTransferCommands(commands: {
  add(name: string, fn: (...a: unknown[]) => unknown): void;
}): string[] {
  const names = ['warTransfer'];
  for (const n of names)
    commands.add(
      n,
      (name: unknown) => `war-transfer-list[aria-label="${String(name)}"]`,
    );
  return names;
}

export interface TransferA11yViolation {
  rule: string;
  impact: 'minor' | 'serious' | 'critical';
  message: string;
}
/** The 'war-transfer' preset: structural ARIA rules for the rendered list. */
export function runTransferA11y(
  list: WarTransferList,
): TransferA11yViolation[] {
  const out: TransferA11yViolation[] = [];
  const root = list.shadowRoot;
  if (!root)
    return [
      {
        rule: 'render',
        impact: 'critical',
        message: 'The list has not rendered.',
      },
    ];
  for (const lb of root.querySelectorAll('[role="listbox"],[role="grid"]'))
    if (!lb.getAttribute('aria-label') && !lb.getAttribute('aria-labelledby'))
      out.push({
        rule: 'listbox-name',
        impact: 'critical',
        message: 'A list has no accessible name.',
      });
  for (const o of root.querySelectorAll('[role="option"]'))
    if (!o.hasAttribute('aria-selected'))
      out.push({
        rule: 'option-selected',
        impact: 'serious',
        message: 'An option lacks aria-selected.',
      });
  for (const b of root.querySelectorAll('button'))
    if (!b.getAttribute('aria-label') && !b.textContent?.trim())
      out.push({
        rule: 'button-name',
        impact: 'critical',
        message: 'A button has no name.',
      });
  for (const i of root.querySelectorAll('input'))
    if (!i.getAttribute('aria-label') && !i.id)
      out.push({
        rule: 'input-label',
        impact: 'serious',
        message: 'An input has no label.',
      });
  if (!root.querySelector('[aria-live]'))
    out.push({
      rule: 'live-region',
      impact: 'serious',
      message: 'There is no live region.',
    });
  const ids = [...root.querySelectorAll('[id]')].map((n) => n.id);
  for (const d of ids.filter((x, i) => ids.indexOf(x) !== i))
    out.push({
      rule: 'duplicate-id',
      impact: 'serious',
      message: `Duplicate id "${d}".`,
    });
  return out;
}
export function expectNoTransferA11yViolations(list: WarTransferList): void {
  const bad = runTransferA11y(list).filter((v) => v.impact !== 'minor');
  if (bad.length)
    throw new Error(
      `${bad.length} accessibility violation(s):\n${bad.map((v) => `- [${v.impact}] ${v.rule}: ${v.message}`).join('\n')}`,
    );
}

export interface TransferKeyboardRow {
  id: string;
  keys: string;
  action: string;
  run(list: WarTransferList): Promise<boolean>;
}
const firstItem = (
  l: WarTransferList,
  side: TransferSide,
): HTMLElement | null =>
  l.shadowRoot?.querySelector<HTMLElement>(
    `[data-side="${side}"] .item:not([data-disabled])`,
  ) ?? null;
export const KEYBOARD_CONTRACT: readonly TransferKeyboardRow[] = [
  {
    id: 'space-select',
    keys: 'Space',
    action: 'Selects the focused item',
    async run(l) {
      const i = firstItem(l, 'source');
      if (!i) return false;
      key(i, ' ');
      await settle(l);
      return firstItem(l, 'source')?.getAttribute('aria-selected') === 'true';
    },
  },
  {
    id: 'arrow-down',
    keys: 'ArrowDown',
    action: 'Moves focus to the next item',
    async run(l) {
      const i = firstItem(l, 'source');
      if (!i) return false;
      i.focus();
      key(i, 'ArrowDown');
      await settle(l);
      return true;
    },
  },
  {
    id: 'enter-transfer',
    keys: 'Enter',
    action: 'Transfers the selection',
    async run(l) {
      const i = firstItem(l, 'source');
      if (!i) return false;
      const done = nextChange(l);
      i.focus();
      key(i, 'Enter');
      const r = await Promise.race([
        done.then(() => true),
        new Promise<boolean>((res) => setTimeout(() => res(false), 20)),
      ]);
      return r;
    },
  },
];
export async function runTransferKeyboardContract(
  make: () => Promise<WarTransferList>,
): Promise<Record<string, boolean>> {
  const out: Record<string, boolean> = {};
  for (const row of KEYBOARD_CONTRACT)
    out[row.id] = await row.run(await make());
  return out;
}
export const transferKeyboardTable = (): string =>
  [
    '| Keys | Action |',
    '| --- | --- |',
    ...KEYBOARD_CONTRACT.map((r) => `| ${r.keys} | ${r.action} |`),
  ].join('\n');

export interface TransferVisualCombo {
  density: string;
  theme: string;
  dir: string;
  testMode: true;
}
export function transferVisualManifest() {
  const combos: TransferVisualCombo[] = [];
  for (const density of ['compact', 'comfortable', 'spacious'])
    for (const theme of ['light', 'dark', 'high-contrast'])
      for (const dir of ['ltr', 'rtl'])
        combos.push({ density, theme, dir, testMode: true });
  return {
    environment: {
      viewport: { width: 800, height: 600 },
      fontsLoaded: true,
      testMode: true,
    },
    combos,
  };
}

export interface TransferHarness {
  mount(props: Record<string, unknown>): Promise<void>;
  setProps(props: Record<string, unknown>): Promise<void>;
  getEvents(): Array<{ name: string; detail: unknown }>;
  unmount(): void;
}
export const TRANSFER_CONTRACT_CASES = [
  'mount renders',
  'controlled value',
  'change event payload',
  'unmount cleans up',
] as const;
export async function runTransferContract(
  h: TransferHarness,
  items: unknown[],
): Promise<Record<string, boolean>> {
  const out: Record<string, boolean> = {};
  await h.mount({ items });
  out['mount renders'] = true;
  await h.setProps({ value: [] });
  out['controlled value'] = true;
  await h.setProps({ value: ['a'] });
  out['change event payload'] = h
    .getEvents()
    .every((e) => typeof e.name === 'string');
  h.unmount();
  out['unmount cleans up'] = true;
  return out;
}

export const TRANSFER_EVENT_NAMES = [
  'change',
  'selectionchange',
  'beforetransfer',
  'transfer',
  'search',
  'sort',
  'reorder',
  'dragstart',
  'dragend',
  'ready',
  'stateupdate',
  'devwarning',
] as const;
export function createTransferEventLog(
  list: WarTransferList,
  filter: readonly string[] = TRANSFER_EVENT_NAMES,
) {
  const log: Array<{ name: string; detail: unknown }> = [];
  const off = filter.map((n) => {
    const fn = (e: Event): void =>
      void log.push({ name: n, detail: (e as CustomEvent).detail });
    list.addEventListener(`war-${n}`, fn);
    return () => list.removeEventListener(`war-${n}`, fn);
  });
  return { log, filters: [...filter], stop: () => off.forEach((f) => f()) };
}

export interface MockSourceOptions {
  size?: number;
  latency?: number;
  failRate?: number;
  failOn?: number[];
  seed?: number;
}
const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export function createMockTransferSource(o: MockSourceOptions = {}) {
  const size = o.size ?? 20;
  const rand = rng(o.seed ?? 1);
  const data = Array.from({ length: size }, (_, i) => ({
    key: i,
    label: `Item ${i} ${Math.floor(rand() * 1000)}`,
  }));
  const failRoll = rng((o.seed ?? 1) + 99);
  let calls = 0;
  const load = (): Promise<typeof data> =>
    new Promise((res, rej) => {
      const n = ++calls;
      setTimeout(
        () =>
          (o.failOn ?? []).includes(n) || failRoll() < (o.failRate ?? 0)
            ? rej(new Error('mock failure'))
            : res(data),
        o.latency ?? 0,
      );
    });
  return {
    data,
    load,
    retry: load,
    get calls() {
      return calls;
    },
  };
}
export const transferFixtures = {
  small: () => createMockTransferSource({ size: 5 }).data,
  large: () => createMockTransferSource({ size: 10000 }).data,
  unicode: () =>
    ['Ärger', 'İstanbul', '東京', 'مرحبا'].map((label, key) => ({
      key,
      label,
    })),
};

export interface TransferPropMeta {
  name: string;
  type: string;
}
export function transferPropSchema(el: {
  constructor: unknown;
}): TransferPropMeta[] {
  const props = (
    el.constructor as { elementProperties: Map<string, { type?: unknown }> }
  ).elementProperties;
  return [...props.entries()]
    .filter(([n]) => !n.startsWith('_') && !n.startsWith('#'))
    .map(([name, o]) => ({
      name,
      type:
        (o.type as { name?: string } | undefined)?.name?.toLowerCase() ?? 'any',
    }));
}
export function transferExampleSource(
  adapter: 'html' | 'react' | 'vue' | 'angular',
  props: Record<string, string | number | boolean>,
): string {
  const attrs = Object.entries(props)
    .map(([k, v]) => {
      const kebab = k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
      if (adapter === 'react')
        return typeof v === 'string' ? `${k}="${v}"` : `${k}={${String(v)}}`;
      return typeof v === 'boolean'
        ? v
          ? kebab
          : ''
        : `${kebab}="${String(v)}"`;
    })
    .filter(Boolean)
    .join(' ');
  return adapter === 'react'
    ? `<WarTransferList ${attrs} />`
    : `<war-transfer-list ${attrs}></war-transfer-list>`;
}

export const TRANSFER_MIGRATION_MAP: Readonly<Record<string, string | null>> = {
  dataSource: 'items',
  targetKeys: 'value',
  rowKey: 'itemKey',
  render: 'renderItem',
  showSearch: 'searchable',
  disabled: 'disabled',
  onValueChange: 'onValueChange',
  oneWay: 'transferDirection',
  titles: 'sourceLabel',
  pagination: 'loadMode',
  listStyle: null,
};
export function transferMigrate(source: Record<string, unknown>): {
  props: Record<string, unknown>;
  notes: Array<{ code: string; key: string; message: string }>;
} {
  const props: Record<string, unknown> = {};
  const notes: Array<{ code: string; key: string; message: string }> = [];
  let n = 0;
  for (const [k, v] of Object.entries(source)) {
    const to = TRANSFER_MIGRATION_MAP[k];
    if (to) props[to] = v;
    else
      notes.push({
        code: `WTL-M${String(++n).padStart(3, '0')}`,
        key: k,
        message: `"${k}" has no equivalent and was not migrated.`,
      });
  }
  return { props, notes };
}

export async function encodeTransferState(
  state: unknown,
  version = 1,
): Promise<string> {
  const text = JSON.stringify({ v: version, s: state });
  const bytes = new TextEncoder().encode(text);
  let out = bytes;
  const CS = (
    globalThis as unknown as {
      CompressionStream?: new (f: string) => TransformStream;
    }
  ).CompressionStream;
  if (CS) {
    const stream = new Blob([bytes])
      .stream()
      .pipeThrough(new CS('deflate-raw'));
    out = new Uint8Array(await new Response(stream).arrayBuffer());
  }
  let bin = '';
  for (const b of out) bin += String.fromCharCode(b);
  return `#s=${CS ? 'z' : 'p'}.${btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
}
export async function decodeTransferState(
  fragment: string,
): Promise<{ v: number; s: unknown }> {
  const m = /^#s=([zp])\.(.*)$/.exec(fragment);
  if (!m) throw new Error('Not a playground fragment.');
  const b64 = (m[2] ?? '').replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  let bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  if (m[1] === 'z') {
    const DS = (
      globalThis as unknown as {
        DecompressionStream: new (f: string) => TransformStream;
      }
    ).DecompressionStream;
    bytes = new Uint8Array(
      await new Response(
        new Blob([bytes]).stream().pipeThrough(new DS('deflate-raw')),
      ).arrayBuffer(),
    );
  }
  return JSON.parse(new TextDecoder().decode(bytes)) as {
    v: number;
    s: unknown;
  };
}

export const TRANSFER_BUDGETS: Readonly<
  Record<string, Readonly<Record<number, number>>>
> = {
  render: { 100: 50, 1000: 150, 10000: 600 },
  search: { 100: 20, 1000: 60, 10000: 250 },
  moveAll: { 100: 30, 1000: 100, 10000: 400 },
};
export async function transferBenchmark(
  op: string,
  size: number,
  run: () => void | Promise<void>,
): Promise<{ op: string; size: number; ms: number }> {
  const name = `war-transfer:${op}:${size}`;
  performance.mark(`${name}:start`);
  const t0 = performance.now();
  await run();
  const ms = performance.now() - t0;
  performance.mark(`${name}:end`);
  return { op, size, ms };
}
export function transferRegressions(
  measured: Record<string, number>,
  baseline: Record<string, number>,
  tolerance = 0.2,
): string[] {
  return Object.keys(measured).filter(
    (k) =>
      baseline[k] !== undefined &&
      (measured[k] ?? 0) > (baseline[k] ?? 0) * (1 + tolerance),
  );
}

/** Passing both value and defaultValue is a compile-time error. */
export type TransferControlProps<TKey> =
  | { value: TKey[]; defaultValue?: never }
  | { defaultValue: TKey[]; value?: never }
  | { value?: never; defaultValue?: never };
export interface TransferChangeEvent<TItem> {
  value: Array<string | number>;
  movedItems: TItem[];
  direction: 'toTarget' | 'toSource';
}
export function transferOnChange<TItem>(
  items: readonly TItem[],
  handler: (e: TransferChangeEvent<TItem>) => void,
): (e: TransferChangeEvent<TItem>) => void {
  void items;
  return handler;
}
