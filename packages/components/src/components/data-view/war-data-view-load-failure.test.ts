import { afterEach, expect, test, vi } from 'vitest';
import { WarDataView } from './war-data-view.js';

const features = WarDataView.features;
const remote = features.remote;
const persistedLayout = features.persistedLayout;
const breakpoints = features.breakpoints;
const loads = { remote: remote.load, persisted: persistedLayout.load, breakpoints: breakpoints.load };

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
  localStorage.clear();
});

const settle = () => new Promise((resolve) => setTimeout(resolve, 20));
type Loadable = { load: () => Promise<object> };

const fail = (feature: Loadable) =>
  vi.spyOn(feature, 'load').mockImplementation(() => Promise.reject(new Error('offline')));

function delay(feature: Loadable, real: () => Promise<object>) {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  const spy = vi.spyOn(feature, 'load').mockImplementation(() => gate.then(real));
  return { release, spy };
}

function make(set: (element: WarDataView) => void = () => undefined) {
  const element = document.createElement('war-data-view') as WarDataView;
  element.keyField = 'id';
  element.data = [{ id: 1 }];
  set(element);
  document.body.append(element);
  return element;
}
const rows = (element: WarDataView) => element.shadowRoot!.querySelector('[part="items"]');

// The failed loads run first: a module that loaded once stays loaded.
test('remote groups whose code cannot load show one error with Retry', async () => {
  const load = fail(remote);
  const element = make((view) => {
    view.data = [{ groupKey: 'a', count: 1 }] as never;
    view.remoteOperations = { grouping: true };
    view.groupDescriptors = [{ field: 'team' }];
  });
  const onQueryError = vi.fn();
  element.onQueryError = onQueryError;
  await vi.waitFor(() => expect(element.shadowRoot!.querySelector('[role="alert"] button')).not.toBeNull());
  const calls = load.mock.calls.length;
  await settle();
  expect(load.mock.calls.length).toBe(calls);
  await element.loadGroup('a');
  await element.loadFacetOptions('team', '');
  expect(onQueryError).toHaveBeenCalledTimes(2);
  element.shadowRoot!.querySelector<HTMLButtonElement>('[role="alert"] button')!.click();
  await vi.waitFor(() => expect(load.mock.calls.length).toBeGreaterThan(calls + 2));
});

test('the first paint is released when the layout code cannot load', async () => {
  fail(persistedLayout);
  fail(breakpoints);
  const element = make((view) => {
    view.persistLayout = true;
    view.breakpoints = { 0: { columns: 3 } };
  });
  await vi.waitFor(() => expect(rows(element)).not.toBeNull());
});

test('the first paint waits for the saved layout and a change made meanwhile wins', async () => {
  localStorage.setItem('war-data-view:default', JSON.stringify({ layout: 'grid', density: 'compact' }));
  const { release, spy } = delay(persistedLayout, loads.persisted);
  const element = make((view) => (view.persistLayout = true));
  await vi.waitFor(() => expect(spy).toHaveBeenCalled());
  await settle();
  expect(rows(element)).toBeNull();
  element.layout = 'table';
  await settle();
  release();
  await vi.waitFor(() => expect(rows(element)).not.toBeNull());
  expect(element.layout).toBe('table');
  expect(element.density).toBe('compact');
  expect(JSON.parse(localStorage.getItem('war-data-view:default')!)).toMatchObject({ layout: 'table' });
});

test('the first paint waits for the breakpoint code', async () => {
  const { release, spy } = delay(breakpoints, loads.breakpoints);
  const element = make((view) => (view.breakpoints = { 0: { layout: 'grid' } }));
  vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({ width: 800 } as DOMRect);
  await vi.waitFor(() => expect(spy).toHaveBeenCalled());
  await settle();
  expect(rows(element)).toBeNull();
  release();
  await vi.waitFor(() => expect(rows(element)).not.toBeNull());
  expect(element.layout).toBe('grid');
});

test('a provider or stream whose code cannot load shows the error with Retry', async () => {
  const load = fail(remote);
  const provider = { load: () => Promise.resolve([{ id: 1 }]) };
  const stream = { subscribe: () => () => undefined };
  for (const source of [provider, stream]) {
    const element = document.createElement('war-data-view') as WarDataView;
    element.keyField = 'id';
    const onError = vi.fn();
    element.loadError = onError;
    if (source === provider) element.dataProvider = provider;
    else element.data = stream as never;
    document.body.append(element);
    await vi.waitFor(() => expect(element.loadState).toBe('error'));
    expect(onError).toHaveBeenCalledTimes(1);
    const calls = load.mock.calls.length;
    element.shadowRoot!.querySelector<HTMLButtonElement>('[role="alert"] button')!.click();
    await vi.waitFor(() => expect(onError).toHaveBeenCalledTimes(2));
    expect(load.mock.calls.length).toBeGreaterThan(calls);
    element.remove();
  }
});

test('remote groups render after a delayed load', async () => {
  const { release } = delay(remote, loads.remote);
  const element = make((view) => {
    view.data = [{ groupKey: 'a', count: 1 }] as never;
    view.remoteOperations = { grouping: true };
    view.groupDescriptors = [{ field: 'team' }];
  });
  await settle();
  release();
  await vi.waitFor(() => expect(element.shadowRoot!.textContent).toContain('a (1)'));
  expect(element.shadowRoot!.querySelector('[role="alert"]')).toBeNull();
});
