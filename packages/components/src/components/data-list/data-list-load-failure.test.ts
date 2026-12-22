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
  await vi.waitFor(() => expect(list.shadowRoot!.querySelector('[role="alert"]')).not.toBeNull());
  expect(load).not.toHaveBeenCalled();
});

// The failed load runs first: a module that loaded once stays loaded.
test('a stream whose code cannot load shows the error and Retry', async () => {
  vi.spyOn(streaming, 'load').mockImplementation(() => Promise.reject(new Error('offline')));
  const list = make();
  await vi.waitFor(() => expect(list.shadowRoot!.querySelector('[role="alert"] button')).not.toBeNull());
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
  await vi.waitFor(() =>
    expect(list.items).toHaveLength(1),
  );
});
