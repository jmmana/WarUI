import { afterEach, expect, it, vi } from 'vitest';
import { WarTabs } from './war-tabs.js';

const features = WarTabs.features as unknown as Record<string, { load: () => Promise<unknown> }>;

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
  vi.restoreAllMocks();
});

/** Makes the persistence chunk wait until the returned function is called. */
function holdPersistence(): () => void {
  const real = features.persistence!.load.bind(features.persistence);
  let release!: () => void;
  const gate = new Promise<void>((done) => (release = done));
  vi.spyOn(features.persistence!, 'load').mockImplementation(() => gate.then(real));
  return release;
}

const items = [
  { value: 'a', label: 'A', content: 'A' },
  { value: 'b', label: 'B', content: 'B' },
];

it('holds the first render until persistence loads, then opens the stored tab', async () => {
  localStorage.setItem('early', JSON.stringify({ value: 'b', at: Date.now() }));
  const release = holdPersistence();
  const tabs = new WarTabs();
  const rendered: string[] = [];
  tabs.addEventListener('war-panel-render', (event) => rendered.push((event as CustomEvent<{ value: string }>).detail.value));
  tabs.items = items;
  tabs.persistKey = 'early';
  document.body.append(tabs);
  await new Promise((done) => setTimeout(done, 20));
  expect(tabs.hasUpdated).toBe(false);
  expect(rendered).toEqual([]);
  release();
  await tabs.updateComplete;
  expect(tabs.value).toBe('b');
  expect(rendered).not.toContain('a');
});

it('forgets the stored values at once, before persistence has loaded', () => {
  for (const suffix of ['', ':layout', ':fields']) localStorage.setItem('gone' + suffix, 'x');
  holdPersistence();
  const tabs = new WarTabs();
  tabs.persistKey = 'gone';
  tabs.forget();
  for (const suffix of ['', ':layout', ':fields']) expect(localStorage.getItem('gone' + suffix)).toBeNull();
});
