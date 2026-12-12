import { afterEach, expect, test, vi } from 'vitest';
import {
  cascadingSelectAll,
  cascadingSelectClick,
  cascadingSelectMake as make,
  cascadingSelectOption,
  cascadingSelectPart,
} from './cascading-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

const lazy = [
  { value: 'a', label: 'Branch A', isLeaf: false },
  { value: 'b', label: 'Leaf B' },
];
const kids = [
  { value: 'a1', label: 'Child 1' },
  { value: 'a2', label: 'Child 2' },
];

test('CASC-A06-F01 loads children lazily when a branch is first opened', async () => {
  const loadData = vi.fn(() => Promise.resolve(kids));
  const el = await make({ open: true, loadData }, lazy);
  await cascadingSelectClick(el, 'Branch A');
  await el.whenIdle();
  await el.updateComplete;
  expect(loadData).toHaveBeenCalledTimes(1);
  expect(cascadingSelectOption(el, 'Child 1')).toBeTruthy();
});

test('CASC-A06-F02 reports a load error and retries', async () => {
  let fail = true;
  const loadData = vi.fn(() =>
    fail ? Promise.reject(new Error('boom')) : Promise.resolve(kids),
  );
  const el = await make({ open: true, loadData }, lazy);
  const errors: unknown[] = [];
  el.addEventListener('war-loaderror', (e) =>
    errors.push((e as CustomEvent).detail),
  );
  await cascadingSelectClick(el, 'Branch A');
  await el.whenIdle();
  await el.updateComplete;
  expect(errors).toHaveLength(1);
  expect(cascadingSelectPart(el, '[role="alert"]')).toBeTruthy();
  fail = false;
  el.retry();
  await el.whenIdle();
  await el.updateComplete;
  expect(cascadingSelectOption(el, 'Child 2')).toBeTruthy();
});

test('CASC-A06-F03 caches loaded branches until invalidated', async () => {
  const loadData = vi.fn(() => Promise.resolve(kids));
  const el = await make({ open: true, loadData }, lazy);
  await cascadingSelectClick(el, 'Branch A');
  await el.whenIdle();
  await cascadingSelectClick(el, 'Branch A');
  await el.whenIdle();
  expect(loadData).toHaveBeenCalledTimes(1);
  el.invalidate(['a']);
  await cascadingSelectClick(el, 'Branch A');
  await el.whenIdle();
  expect(loadData).toHaveBeenCalledTimes(2);
  el.clearCache();
  expect(el.loadedCount).toBe(0);
});

test('CASC-A06-F04 prefetches a branch after hover intent, up to a limit', async () => {
  vi.useFakeTimers();
  const loadData = vi.fn(() => Promise.resolve(kids));
  const data = [
    { value: 'a', label: 'A', isLeaf: false },
    { value: 'b', label: 'B', isLeaf: false },
  ];
  const el = await make(
    {
      open: true,
      loadData,
      prefetch: true,
      prefetchDelay: 50,
      prefetchLimit: 1,
    },
    data,
  );
  cascadingSelectOption(el, 'A')!.dispatchEvent(new MouseEvent('mouseenter'));
  vi.advanceTimersByTime(60);
  cascadingSelectOption(el, 'B')!.dispatchEvent(new MouseEvent('mouseenter'));
  vi.advanceTimersByTime(60);
  expect(loadData).toHaveBeenCalledTimes(1);
});

test('CASC-A06-F05 server search is debounced and announces the request', async () => {
  vi.useFakeTimers();
  const remoteSearch = vi.fn(() =>
    Promise.resolve([{ value: 'r', label: 'Remote hit' }]),
  );
  const el = await make({
    open: true,
    showSearch: true,
    remoteSearch,
    searchDelay: 100,
  });
  const requests: unknown[] = [];
  el.addEventListener('war-searchrequest', (e) =>
    requests.push((e as CustomEvent).detail),
  );
  el.search('r');
  el.search('re');
  vi.advanceTimersByTime(150);
  await vi.advanceTimersByTimeAsync(0);
  await el.updateComplete;
  expect(remoteSearch).toHaveBeenCalledTimes(1);
  expect(requests).toEqual([{ text: 're' }]);
  expect(cascadingSelectAll(el, '.result')).toHaveLength(1);
});

test('CASC-A06-F06 stepped mode starts at the first level and can reset after a change', async () => {
  const el = await make({ mode: 'stepped', resetOnChange: true, open: true });
  expect(el.expandedPath).toHaveLength(0);
  await cascadingSelectClick(el, 'Colombia');
  await cascadingSelectClick(el, 'Antioquia');
  await cascadingSelectClick(el, 'Medellín');
  expect(el.value).toEqual(['co', 'ant', 'med']);
  expect(el.expandedPath).toHaveLength(0);
});

test('CASC-A06-F07 pages a column with a load-more button and a total', async () => {
  const loadData = vi.fn((_n: unknown, _s: unknown, page: { offset: number }) =>
    Promise.resolve({
      items: page.offset === 0 ? kids : [{ value: 'a3', label: 'Child 3' }],
      total: 3,
    }),
  );
  const el = await make({ open: true, loadData, pageSize: 2 }, lazy);
  await cascadingSelectClick(el, 'Branch A');
  await el.whenIdle();
  await el.updateComplete;
  const more = cascadingSelectPart(el, '.more')!;
  more.click();
  await el.whenIdle();
  await el.updateComplete;
  expect(
    cascadingSelectAll(el, '.column')[1]!.querySelectorAll('.option'),
  ).toHaveLength(3);
  expect(cascadingSelectPart(el, '.more')).toBeNull();
});

test('CASC-A06-F08 reload and invalidate fetch fresh children', async () => {
  const loadData = vi.fn(() => Promise.resolve(kids));
  const el = await make({ open: true, loadData }, lazy);
  await cascadingSelectClick(el, 'Branch A');
  await el.whenIdle();
  el.reload(['a']);
  await el.whenIdle();
  expect(loadData).toHaveBeenCalledTimes(2);
});

test('CASC-A06-F09 resolves an initial value that is not loaded yet', async () => {
  const loadData = vi.fn(() => Promise.resolve(kids));
  const resolved: unknown[] = [];
  const el = document.createElement('war-cascading-select');
  el.options = lazy;
  el.loadData = loadData;
  el.valueMode = 'leaf';
  el.resolveValue = () => Promise.resolve(['a', 'a2']);
  el.addEventListener('war-valueresolved', (e) =>
    resolved.push((e as CustomEvent).detail),
  );
  el.value = 'a2';
  document.body.append(el);
  await el.updateComplete;
  await el.whenIdle();
  await new Promise((r) => setTimeout(r, 5));
  await el.updateComplete;
  expect(resolved).toHaveLength(1);
  expect(el.selectedNodes[0]?.label).toBe('Child 2');
});

test('CASC-A06-F10 takes part in forms: name, reset and dirty state', async () => {
  const form = document.createElement('form');
  document.body.append(form);
  const el = document.createElement('war-cascading-select');
  el.options = [
    { value: 'a', label: 'A', children: [{ value: 'b', label: 'B' }] },
  ];
  el.name = 'pick';
  el.defaultValue = ['a', 'b'];
  form.append(el);
  await el.updateComplete;
  expect(el.value).toEqual(['a', 'b']);
  expect(el.dirty).toBe(false);
  el.clear();
  expect(el.dirty).toBe(true);
  el.formResetCallback();
  await el.updateComplete;
  expect(el.value).toEqual(['a', 'b']);
  expect(el.dirty).toBe(false);
});

test('CASC-A06-F11 events carry change, expand, openchange and searchtext details', async () => {
  const el = await make({ showSearch: true });
  const log: string[] = [];
  for (const name of [
    'war-change',
    'war-expand',
    'war-openchange',
    'war-searchtext',
  ])
    el.addEventListener(name, (e) =>
      log.push(
        `${name}:${JSON.stringify((e as CustomEvent<Record<string, unknown>>).detail['text'] ?? (e as CustomEvent<Record<string, unknown>>).detail['open'] ?? (e as CustomEvent<Record<string, unknown>>).detail['value'] ?? (e as CustomEvent<Record<string, unknown>>).detail['path'])}`,
      ),
    );
  el.show();
  await el.updateComplete;
  await cascadingSelectClick(el, 'México');
  el.search('gua');
  await el.updateComplete;
  expect(log).toEqual([
    'war-openchange:true',
    'war-expand:["mx"]',
    'war-searchtext:"gua"',
  ]);
});

test('CASC-A06-F12 offers an imperative API', async () => {
  const el = await make({});
  el.show();
  await el.updateComplete;
  expect(el.open).toBe(true);
  const node = await el.expandTo(['co', 'ant']);
  expect(node!.label).toBe('Antioquia');
  el.scrollToOption(['mx', 'jal', 'gdl']);
  expect(el.activeNode!.label).toBe('Guadalajara');
  el.hide();
  await el.updateComplete;
  expect(el.open).toBe(false);
});
