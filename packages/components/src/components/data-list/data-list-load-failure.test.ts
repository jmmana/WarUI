import { afterEach, expect, test, vi } from 'vitest';
import { WarDataList } from './war-data-list.js';

const streaming = WarDataList.features.streaming;
const real = streaming.load;

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

async function* rows() {
  await Promise.resolve();
  yield [{ id: 'a' }];
}

function make() {
  const list = document.createElement('war-data-list') as WarDataList;
  list.dataSource = rows();
  document.body.append(list);
  return list;
}

const provider = WarDataList.features.provider;

test('a provider whose request code cannot load shows the error and is not called', async () => {
  vi.spyOn(provider, 'load').mockImplementation(() => Promise.reject(new Error('offline')));
  const load = vi.fn(() => Promise.resolve({ items: [] }));
  const list = document.createElement('war-data-list') as WarDataList;
  list.dataProvider = load;
  document.body.append(list);
  await vi.waitFor(() => expect(list.shadowRoot!.querySelector('[role="alert"]')).not.toBeNull(), { timeout: 10_000 });
  expect(load).not.toHaveBeenCalled();
});

function connect(load: WarDataList['dataProvider']) {
  const list = document.createElement('war-data-list') as WarDataList;
  list.dataProvider = load;
  document.body.append(list);
  return list;
}

/** Waits for the first render: the request it starts is then waiting for its code. */
const requested = (...lists: WarDataList[]) =>
  vi.waitFor(
    () => {
      for (const list of lists) expect([list.hasUpdated, list.dataState]).toEqual([true, 'loading']);
    },
    { timeout: 10_000 },
  );

/** Holds the provider code back until `release` or `refuse` is called. */
function holdProviderCode() {
  const real = provider.load;
  let release!: () => void;
  let refuse!: () => void;
  const gate = new Promise<void>((resolve, reject) => {
    release = resolve;
    refuse = () => reject(new Error('offline'));
  });
  const spy = vi.spyOn(provider, 'load').mockImplementation(() => gate.then(real));
  return { spy, release, refuse };
}

test('a request cancelled while its code loads shows no error when the load fails', async () => {
  const code = holdProviderCode();
  const load = vi.fn(() => Promise.resolve({ items: [] }));
  const list = connect(load);
  await requested(list);
  expect(code.spy).toHaveBeenCalled();
  list.abortPending();
  code.refuse();
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(load).not.toHaveBeenCalled();
  expect(list.shadowRoot!.querySelector('[role="alert"]')).toBeNull();
  expect(list.dataState).toBe('idle');
});

test('a request cancelled or replaced while its code loads never calls its source', async () => {
  const code = holdProviderCode();
  const cancelled = vi.fn(() => Promise.resolve({ items: [{ id: 'old' }] }));
  const replaced = vi.fn(() => Promise.resolve({ items: [{ id: 'old' }] }));
  const newer = vi.fn(() => Promise.resolve({ items: [{ id: 'new' }] }));
  const first = connect(cancelled);
  const second = connect(replaced);
  await requested(first, second);
  expect(code.spy).toHaveBeenCalled();
  first.abortPending();
  second.dataProvider = newer;
  // Not `updateComplete`: it waits for the code this test holds back.
  await new Promise((resolve) => setTimeout(resolve));
  code.release();
  await vi.waitFor(() => expect(second.dataState).toBe('ready'), { timeout: 10_000 });
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(cancelled).not.toHaveBeenCalled();
  expect(replaced).not.toHaveBeenCalled();
  expect(newer).toHaveBeenCalledTimes(1);
  expect(first.dataState).toBe('idle');
  for (const list of [first, second])
    expect(list.shadowRoot!.querySelector('[role="alert"]')).toBeNull();
});

// The failed load runs first: a module that loaded once stays loaded.
test('a stream whose code cannot load shows the error and Retry', async () => {
  vi.spyOn(streaming, 'load').mockImplementation(() => Promise.reject(new Error('offline')));
  const list = make();
  await vi.waitFor(() => expect(list.shadowRoot!.querySelector('[role="alert"] button')).not.toBeNull(), {
    timeout: 10_000,
  });
  expect(list.shadowRoot!.querySelector('[role="alert"]')!.textContent).toContain('Unable to load items');
});

test('a stream delivers its items after a delayed load', async () => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  vi.spyOn(streaming, 'load').mockImplementation(() => gate.then(real));
  const list = make();
  await new Promise((resolve) => setTimeout(resolve));
  expect(list.shadowRoot!.querySelector('[role="alert"]')).toBeNull();
  release();
  await vi.waitFor(() => expect(list.items).toHaveLength(1), { timeout: 10_000 });
});
