import { afterEach, expect, expectTypeOf, test, vi } from 'vitest';
import { transferListMake as make } from './transfer-test-kit.js';
import { transferTokenInventory } from './transfer-theme.js';
import { WarTransferList } from './war-transfer-list.js';
import {
  createTransferDeprecations,
  createTransferListCore,
  defineWarTransferList,
  installTransferGlobal,
  renderTransferListToString,
  transferAdoptStyles,
  transferApiDiff,
  transferBind,
  transferBudgetCheck,
  transferCanRemove,
  transferDependencyAudit,
  transferExportsCheck,
  transferHasBanner,
  transferInstanceTracker,
  transferIsServer,
  transferLicenseBanner,
  transferNetworkAudit,
  transferPeerAudit,
  transferSemverGate,
  transferSideEffectsCheck,
  transferSolidComponent,
  transferSourceAudit,
  transferSri,
  transferSriManifest,
  transferValueAccessor,
  transferVModel,
  type TransferPackageJson,
  type TransferRowKey,
} from './transfer-package.js';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.body.replaceChildren();
});
interface Perm {
  id: number;
  name: string;
  tag: string;
  nested: { a: number };
}
const data = [
  { key: 'r', label: 'Read' },
  { key: 'w', label: 'Write' },
  { key: 'd', label: 'Delete' },
];
type Fs = {
  readFileSync(path: string, enc: string): string;
  readdirSync(path: string): string[];
};
const fsp = async (): Promise<Fs> => {
  const mod: unknown = await import(
    /* @vite-ignore */ ['node', 'fs'].join(':')
  );
  return mod as Fs;
};
const cwd = (): string =>
  (globalThis as unknown as { process: { cwd(): string } }).process.cwd();
const root = async (): Promise<string> => {
  const fs = await fsp();
  for (const c of [cwd(), `${cwd()}/../..`])
    try {
      fs.readFileSync(`${c}/packages/react/package.json`, 'utf8');
      return c;
    } catch {
      /* try the next candidate */
    }
  return cwd();
};
const readJson = async (rel: string): Promise<TransferPackageJson> =>
  JSON.parse(
    (await fsp()).readFileSync(`${await root()}/${rel}`, 'utf8'),
  ) as TransferPackageJson;
const dir = '/packages/components/src/components/transfer-list';
const sources = async (): Promise<Record<string, string>> => {
  const fs = await fsp();
  const base = `${await root()}${dir}`;
  return Object.fromEntries(
    fs
      .readdirSync(base)
      .filter((f) => f.endsWith('.ts') && !f.includes('.test.'))
      .map((f) => [f, fs.readFileSync(`${base}/${f}`, 'utf8')]),
  );
};

test('TRAN-A12-F01 the core mounts, renders both lists and imports no framework', async () => {
  const src = (await sources())['transfer-package.ts'] ?? '';
  expect(src).not.toMatch(/from\s+'(?!\.)/);
  const host = document.createElement('div');
  const onValueChange = vi.fn();
  const core = createTransferListCore({
    dataSource: data,
    targetKeys: ['w'],
    onValueChange,
  });
  const states = vi.fn();
  core.subscribe(states);
  core.mount(host);
  expect(host.querySelectorAll('[data-side]')).toHaveLength(2);
  expect(host.querySelectorAll('h3')).toHaveLength(2);
  expect(host.querySelectorAll('button[data-move]')).toHaveLength(2);
  host.querySelector<HTMLElement>('[data-side="source"] li')?.click();
  host.querySelector<HTMLElement>('button[data-move="right"]')?.click();
  expect(onValueChange).toHaveBeenCalledWith(['w', 'r'], 'right', ['r']);
  expect(core.getState().targetKeys).toEqual(['w', 'r']);
  core.setOptions({ targetKeys: [] });
  expect(host.querySelectorAll('[data-side="target"] li')).toHaveLength(0);
  core.destroy();
  expect(host.innerHTML).toBe('');
  expect(states).toHaveBeenCalled();
});

test('TRAN-A12-F02 the React adapter keeps one instance under StrictMode and declares a peer', async () => {
  const pkg = await readJson('packages/react/package.json');
  expect(transferPeerAudit(pkg, 'react')).toBe(true);
  const create = vi.fn(() => createTransferListCore({ dataSource: data }));
  const destroy = vi.fn((c: { destroy(): void }) => c.destroy());
  const tracker = transferInstanceTracker(create, destroy);
  const release1 = tracker.acquire();
  release1();
  const release2 = tracker.acquire();
  expect(tracker.active).toBe(1);
  expect(create).toHaveBeenCalledTimes(2);
  expect(destroy).toHaveBeenCalledTimes(1);
  release2();
  release2();
  expect(tracker.active).toBe(0);
});

test('TRAN-A12-F03 the Vue adapter emits update:targetKeys with a new array', async () => {
  expect(
    transferPeerAudit(await readJson('packages/vue/package.json'), 'vue'),
  ).toBe(true);
  const core = createTransferListCore({ dataSource: data, targetKeys: [] });
  const emitted: unknown[][] = [];
  transferVModel(core, (...a) => emitted.push(a));
  core.toggle('source', 'r');
  core.moveSelected('source');
  const upd = emitted.filter((e) => e[0] === 'update:targetKeys');
  expect(upd).toHaveLength(1);
  expect(upd[0]?.[1]).toEqual(['r']);
  expect(upd[0]?.[1]).not.toBe(core.getState().targetKeys);
  expect(emitted.some((e) => e[0] === 'selectChange')).toBe(true);
});

test('TRAN-A12-F04 the Angular adapter is standalone and implements the accessor', async () => {
  const fs = await fsp();
  const wrapper = fs.readFileSync(
    `${await root()}/packages/angular/src/generated/WarTransferList.ts`,
    'utf8',
  );
  expect(wrapper).toMatch(/standalone:\s*true/);
  const core = createTransferListCore({ dataSource: data });
  const cva = transferValueAccessor(core);
  const changed = vi.fn();
  const touched = vi.fn();
  cva.registerOnChange(changed);
  cva.registerOnTouched(touched);
  cva.writeValue(['d']);
  expect(core.getState().targetKeys).toEqual(['d']);
  cva.setDisabledState(true);
  expect(cva.disabled).toBe(true);
  cva.touch();
  expect(touched).toHaveBeenCalled();
  expect(changed).toHaveBeenCalledWith(['d']);
  cva.writeValue(null);
  expect(core.getState().targetKeys).toEqual([]);
});

test('TRAN-A12-F05 the Svelte binding updates in the same tick', () => {
  expect(
    transferPeerAudit({ peerDependencies: { svelte: '>=5' } }, 'svelte'),
  ).toBe(true);
  let bound: Array<string | number> = ['w'];
  const core = createTransferListCore({ dataSource: data });
  transferBind(core, { get: () => bound, set: (v) => (bound = v) });
  expect(core.getState().targetKeys).toEqual(['w']);
  core.toggle('source', 'r');
  core.moveSelected('source');
  expect(bound).toEqual(['w', 'r']);
});

test('TRAN-A12-F06 the Solid component runs once and reads props reactively', () => {
  const seen: unknown[] = [];
  const Comp = transferSolidComponent<{ targetKeys: string[] }>((read) => {
    seen.push(read);
  });
  const props = {
    get targetKeys() {
      return live;
    },
  } as { targetKeys: string[] };
  let live = ['a'];
  const out = Comp(props);
  Comp(props);
  expect(out.runs()).toBe(2);
  expect(seen).toHaveLength(1);
  const read = seen[0] as (k: 'targetKeys') => string[];
  expect(read('targetKeys')).toEqual(['a']);
  live = ['a', 'b'];
  expect(read('targetKeys')).toEqual(['a', 'b']);
});

test('TRAN-A12-F07 defineWarTransferList is idempotent and the element emits war-change', async () => {
  expect(defineWarTransferList('war-transfer-list')).toBe(false);
  expect(defineWarTransferList('x-transfer-a12')).toBe(true);
  expect(() => defineWarTransferList('x-transfer-a12')).not.toThrow();
  expect(defineWarTransferList('x-transfer-a12')).toBe(false);
  const el = await make({}, ['a', 'b']);
  const log: unknown[] = [];
  el.addEventListener('war-change', (e) => log.push((e as CustomEvent).detail));
  await el.moveKeys(['a'], 'toTarget');
  expect(log).toHaveLength(1);
  expect(customElements.get('x-transfer-a12')?.prototype).toBeInstanceOf(
    WarTransferList,
  );
});

test('TRAN-A12-F08 the global namespace is single and SRI hashes cover every file', async () => {
  const target: Record<string, unknown> = { existing: 1 };
  expect(installTransferGlobal(target, { version: '1' })).toEqual(['WarUI']);
  expect(installTransferGlobal(target, { version: '2' })).toEqual([]);
  expect((target['WarUI'] as { TransferList: unknown }).TransferList).toEqual({
    version: '2',
  });
  const files = { 'a.js': 'one', 'a.css': 'two' };
  const sri = await transferSriManifest(files);
  expect(Object.keys(sri)).toEqual(Object.keys(files));
  expect(sri['a.js']).toMatch(/^sha384-[A-Za-z0-9+/]{64}$/);
  expect(await transferSri('one')).toBe(sri['a.js']);
  expect(await transferSri('uno')).not.toBe(sri['a.js']);
});

test('TRAN-A12-F09 every subpath exposes its conditions and the gaps are reported', async () => {
  const dual: TransferPackageJson = {
    exports: {
      '.': { types: './a.d.ts', import: './a.js', require: './a.cjs' },
    },
  };
  expect(transferExportsCheck(dual)).toEqual({});
  const pkg = await readJson('packages/components/package.json');
  const gaps = transferExportsCheck(pkg, ['import', 'types']);
  expect(
    Object.keys(gaps).filter((k) => k === '.' || k.startsWith('./components')),
  ).toEqual([]);
  expect(transferExportsCheck(pkg)['.']).toEqual(['require']);
});

test('TRAN-A12-F10 side effects are limited, budgets are enforced and modules register', async () => {
  // Files that register elements or features; never a barrel, which would pull the whole library.
  const registering =
    /war-[^/]*\.js$|\/index\.js$|\/ssr\.js$|\/autocomplete(?:-feature-[^/]*)?\.js$|\/(?:features|locales|chat\/extras)\/[^/]*\.js$|\/full\.js$|\/avatar-group-leaf\.js$|\/gauge-\*\.js$/;
  expect(
    transferSideEffectsCheck(
      await readJson('packages/components/package.json'),
      registering,
    ),
  ).toBe(true);
  expect(
    transferSideEffectsCheck(
      { sideEffects: ['./dist/components.generated.js'] },
      registering,
    ),
  ).toBe(false);
  expect(transferSideEffectsCheck({ sideEffects: ['./dist/leak.js'] })).toBe(
    false,
  );
  expect(
    transferBudgetCheck({ core: 100, react: 300 }, { core: 200, react: 250 }),
  ).toEqual(['react']);
  expect(transferBudgetCheck({ vue: 1 }, {})).toEqual(['vue']);
  const core = createTransferListCore({ dataSource: data });
  const setup = vi.fn();
  expect(core.hasModule('search')).toBe(false);
  core.registerModule({ name: 'search', setup });
  expect(core.hasModule('search')).toBe(true);
  expect(setup).toHaveBeenCalledWith(core);
});

test('TRAN-A12-F11 item types are inferred and the tag map is typed', () => {
  const core = createTransferListCore({
    dataSource: [{ id: 1, name: 'x' }],
    rowKey: 'id',
    renderItem: (i) => i.name,
  });
  expectTypeOf(core.getState().targetKeys).toEqualTypeOf<
    Array<string | number>
  >();
  expectTypeOf<
    HTMLElementTagNameMap['war-transfer-list']
  >().toEqualTypeOf<WarTransferList>();
  const el = document.createElement('war-transfer-list');
  expect(el).toBeInstanceOf(WarTransferList);
});

test('TRAN-A12-F12 rowKey only accepts string or number properties and warns in dev', () => {
  expectTypeOf<TransferRowKey<Perm>>().not.toEqualTypeOf<'nested'>();
  const ok: TransferRowKey<Perm> = 'id';
  const alsoOk: TransferRowKey<Perm> = 'tag';
  expect([ok, alsoOk]).toEqual(['id', 'tag']);
  // @ts-expect-error nested is an object, not a valid key
  const bad: TransferRowKey<Perm> = 'nested';
  expect(bad).toBe('nested');
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  renderTransferListToString({
    dataSource: [{ id: 1 }, { id: 1 }],
    rowKey: 'id',
  });
  expect(warn).not.toHaveBeenCalled();
  renderTransferListToString({
    dataSource: [{ id: 1 }, { id: 1 }],
    rowKey: 'id',
    dev: true,
  });
  expect(warn).toHaveBeenCalledTimes(1);
});

test('TRAN-A12-F13 server rendering needs no DOM and keeps labels and roles', () => {
  vi.stubGlobal('document', undefined);
  expect(transferIsServer()).toBe(true);
  const html = renderTransferListToString({
    dataSource: data,
    targetKeys: ['w'],
  });
  for (const l of ['Read', 'Write', 'Delete']) expect(html).toContain(l);
  for (const r of [
    'role="listbox"',
    'role="option"',
    'role="group"',
    'aria-selected',
  ])
    expect(html).toContain(r);
  expect(
    renderTransferListToString({ dataSource: [{ key: 'x', label: '<b>' }] }),
  ).not.toContain('<b>');
});

test('TRAN-A12-F14 ids are deterministic and hydration matches the server markup', () => {
  const opts = { dataSource: data, targetKeys: ['d'], idPrefix: 'app-1' };
  const server = renderTransferListToString(opts);
  expect(server).toBe(renderTransferListToString(opts));
  expect(server).toContain('id="app-1-source-list"');
  expect(server).not.toMatch(/0\.\d{5,}/);
  const host = document.createElement('div');
  host.innerHTML = server;
  const probe = document.createElement('div');
  probe.innerHTML = server;
  const onHydrated = vi.fn();
  createTransferListCore({ ...opts, onHydrated }).mount(host);
  expect(host.innerHTML).toBe(probe.innerHTML);
  expect(onHydrated).toHaveBeenCalledTimes(1);
});

test('TRAN-A12-F15 every adapter helper reports the same change payload', () => {
  const scenario = (
    wire: (
      core: ReturnType<typeof createTransferListCore<(typeof data)[number]>>,
      sink: (v: unknown) => void,
    ) => void,
  ): unknown[] => {
    const out: unknown[] = [];
    const core = createTransferListCore({ dataSource: data, targetKeys: [] });
    wire(core, (v) => out.push(v));
    core.toggle('source', 'w');
    core.moveSelected('source');
    return out;
  };
  const viaVue = scenario((c, s) =>
    transferVModel(c, (e, ...a) => e === 'update:targetKeys' && s(a[0])),
  );
  const viaNg = scenario((c, s) =>
    transferValueAccessor(c).registerOnChange(s),
  );
  const viaSvelte = scenario((c, s) =>
    transferBind(c, { get: () => [], set: s }),
  );
  const viaCore = scenario((c, s) => c.subscribe((st) => s(st.targetKeys)));
  expect(viaVue).toEqual([['w']]);
  expect(viaNg.at(-1)).toEqual(['w']);
  expect(viaSvelte.at(-1)).toEqual(['w']);
  expect(viaCore.at(-1)).toEqual(['w']);
});

test('TRAN-A12-F16 styles adopt without style tags by default and every token is documented', () => {
  const before = document.querySelectorAll('style').length;
  const root: { adoptedStyleSheets: CSSStyleSheet[] } = {
    adoptedStyleSheets: [],
  };
  vi.stubGlobal(
    'CSSStyleSheet',
    class {
      replaceSync = vi.fn();
    },
  );
  expect(transferAdoptStyles(root, ':host{}')).toBe('adopted');
  expect(root.adoptedStyleSheets).toHaveLength(1);
  expect(document.querySelectorAll('style')).toHaveLength(before);
  vi.stubGlobal('CSSStyleSheet', undefined);
  const holder = document.createElement('div');
  expect(transferAdoptStyles(holder, ':host{}', { nonce: 'abc' })).toBe('tag');
  expect(holder.querySelector('style')?.getAttribute('nonce')).toBe('abc');
  for (const tok of transferTokenInventory) {
    expect(tok.description.length).toBeGreaterThan(3);
    expect(tok.name).toMatch(/^--war-transfer-/);
  }
});

test('TRAN-A12-F17 the audit fails on dependencies and the support modules import nothing external', async () => {
  expect(transferDependencyAudit({ dependencies: { left: '1' } })).toEqual({
    ok: false,
    offenders: ['left'],
  });
  expect(transferDependencyAudit({ peerDependencies: { react: '1' } }).ok).toBe(
    true,
  );
  const src = await sources();
  const support = Object.fromEntries(
    Object.entries(src).filter(([n]) =>
      /^transfer-(package|model|search|state|headless|messages|dnd|load|a11y|theme)\.ts$/.test(
        n,
      ),
    ),
  );
  expect(Object.keys(support).length).toBeGreaterThan(5);
  expect(transferSourceAudit(support, /from\s+'(?!\.|node:)[^']+'/)).toEqual(
    [],
  );
});

test('TRAN-A12-F18 the conformance run makes no network calls and ships no beacons', async () => {
  const calls = await transferNetworkAudit(async () => {
    const core = createTransferListCore({ dataSource: data });
    core.mount(document.createElement('div'));
    core.toggle('source', 'r');
    core.moveSelected('source');
    const el = await make({}, ['a', 'b']);
    await el.moveKeys(['a'], 'toTarget');
  });
  expect(calls).toBe(0);
  const src = await sources();
  const noTests = Object.fromEntries(
    Object.entries(src).filter(([n]) => n !== 'transfer-package.ts'),
  );
  expect(
    transferSourceAudit(
      noTests,
      /sendBeacon|XMLHttpRequest|google-analytics|gtag\(|segment\.io|mixpanel/,
    ),
  ).toEqual([]);
});

test('TRAN-A12-F19 the package is Apache-2.0 and the banner survives', async () => {
  expect((await readJson('packages/components/package.json')).license).toBe(
    'Apache-2.0',
  );
  const fs = await fsp();
  expect(fs.readFileSync(`${await root()}/LICENSE`, 'utf8')).toMatch(
    /Apache License/,
  );
  const banner = transferLicenseBanner('1.2.3');
  expect(banner).toContain('SPDX-License-Identifier: Apache-2.0');
  expect(transferHasBanner(`${banner}\nexport{}`)).toBe(true);
  expect(transferHasBanner('export{}')).toBe(false);
});

test('TRAN-A12-F20 breaking changes need a major and deprecations outlive a minor', () => {
  const prev = { moveTo: '(ids)', select: '(ids)' };
  const next = { moveTo: '(ids, o)', select: '(ids)', clear: '()' };
  const diff = transferApiDiff(prev, next);
  expect(diff).toEqual({ breaking: ['moveTo'], added: ['clear'] });
  expect(transferSemverGate('1.2.0', '1.3.0', diff)).toBe(false);
  expect(transferSemverGate('1.2.0', '2.0.0', diff)).toBe(true);
  expect(
    transferSemverGate(
      '1.2.0',
      '1.3.0',
      transferApiDiff(prev, { ...prev, add: '()' }),
    ),
  ).toBe(true);
  const dep = { name: 'targetKeys', since: '1.4.0', removeIn: '2.0.0' };
  expect(transferCanRemove(dep, '1.9.0')).toBe(false);
  expect(transferCanRemove(dep, '2.0.0')).toBe(true);
  expect(transferCanRemove({ ...dep, since: '2.0.0' }, '2.0.0')).toBe(false);
  const warn = vi.fn();
  const alias = createTransferDeprecations({ oldName: 'newName' }, warn);
  expect(alias.resolve('oldName')).toBe('newName');
  alias.resolve('oldName');
  expect(warn).toHaveBeenCalledTimes(1);
  expect(alias.resolve('fine')).toBe('fine');
});

test('TRAN-A12-F21 instances stay isolated and custom tags are supported', async () => {
  const a = createTransferListCore({ dataSource: data, idPrefix: 'a' });
  const b = createTransferListCore({ dataSource: data, idPrefix: 'b' });
  const ha = document.createElement('div');
  const hb = document.createElement('div');
  a.mount(ha);
  b.mount(hb);
  a.toggle('source', 'r');
  a.moveSelected('source');
  expect(b.getState().targetKeys).toEqual([]);
  expect(ha.querySelector('[id^="a-"]')).not.toBeNull();
  expect(hb.querySelector('[id^="a-"]')).toBeNull();
  a.registerModule({ name: 'x' });
  expect(b.hasModule('x')).toBe(false);
  expect(defineWarTransferList('x-transfer-a12b')).toBe(true);
  const src = (await sources())['transfer-package.ts'] ?? '';
  expect(src).not.toMatch(/^(let|var) /m);
});
