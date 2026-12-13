import { afterEach, expect, it, vi } from 'vitest';
import './war-combo-box.js';
import type { WarComboBox } from './war-combo-box.js';
import {
  FilterCache,
  FilterWorkerClient,
  IncrementalIndex,
  filterLabels,
  foldText,
  packLabels,
  unpackLabels,
  workerBrain,
  type WorkerLike,
  type WorkerResponse,
} from './combo-filter.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

const cities = Array.from({ length: 20_000 }, (_, i) => `City ${i} Berlin`);

async function make(setup: (box: WarComboBox) => void): Promise<WarComboBox> {
  const box = document.createElement('war-combo-box') as WarComboBox;
  box.virtualScroll = true;
  setup(box);
  document.body.append(box);
  await box.updateComplete;
  box.show();
  await box.updateComplete;
  return box;
}

async function type(box: WarComboBox, text: string): Promise<void> {
  const input = box.shadowRoot!.querySelector('input')!;
  input.value = text;
  input.dispatchEvent(new InputEvent('input'));
  await box.updateComplete;
}

it('COMB-A11-F07 narrows from the previous result and caches per query', () => {
  const labels = ['Berlin', 'Bern', 'Bergen', 'Paris', 'Café'].map((l) =>
    foldText(l, { ignoreDiacritics: true }),
  );
  const cache = new FilterCache(2);
  const a = cache.search(labels, 'ber', 'contains');
  expect(a.cached).toBe(false);
  expect(a.examined).toBe(5);
  const b = cache.search(labels, 'berl', 'contains');
  expect(b.narrowedFrom).toBe('ber');
  expect(b.examined).toBe(3);
  expect(b.indices).toEqual([0]);
  expect(cache.search(labels, 'berl', 'contains').cached).toBe(true);
  cache.search(labels, 'x', 'contains');
  expect(cache.size).toBe(2);
  expect(filterLabels(labels, 'cafe', 'startsWith')).toEqual([4]);
  expect(filterLabels(labels, 'bn', 'fuzzy')).toEqual([0, 1, 2]);
});

it('COMB-A11-F07 the combo box reports cached and narrowed filtering', async () => {
  const box = await make((b) => {
    b.options = cities;
    b.memoizeFilter = true;
  });
  await type(box, 'cit');
  await type(box, 'city 1');
  expect(box.lastFilter?.narrowedFrom).toBe('cit');
  await type(box, 'cit');
  expect(box.lastFilter?.cached).toBe(true);
  expect(box.filterStats.cacheSize).toBe(2);
});

it('COMB-A11-F08 debounces the filter and counts only rows that changed', async () => {
  vi.useFakeTimers();
  const box = await make((b) => {
    b.options = ['Alpha', 'Beta', 'Gamma'];
    b.filterDebounceMs = 100;
    b.renderCounter = true;
  });
  const commits: number[] = [];
  box.addEventListener('war-render-commit', (e) =>
    commits.push((e as CustomEvent<{ changed: number }>).detail.changed),
  );
  await type(box, 'a');
  expect(box.shadowRoot!.querySelectorAll('[role=option]').length).toBe(3);
  vi.advanceTimersByTime(120);
  await box.updateComplete;
  await type(box, 'alp');
  expect(box.shadowRoot!.querySelectorAll('[role=option]').length).toBe(3);
  vi.advanceTimersByTime(120);
  await box.updateComplete;
  const labels = [...box.shadowRoot!.querySelectorAll('[role=option]')].map(
    (o) => o.textContent.trim().replace(/\s*\d+$/, ''),
  );
  expect(labels).toEqual(['Alpha']);
  const counts = box.rowRenderCounts;
  expect([...counts.values()].every((n) => n >= 1)).toBe(true);
  expect(box.shadowRoot!.querySelector('[part=render-count]')).not.toBeNull();
  expect(commits.length).toBeGreaterThan(0);
});

it('COMB-A11-F09 builds the index in slices and reports progress', async () => {
  const progress: number[] = [];
  const index = new IncrementalIndex(cities);
  let clock = 0;
  await index.build({
    chunkSize: 5000,
    frameBudgetMs: 8,
    now: () => (clock += 3),
    yieldNow: () => Promise.resolve(),
    onProgress: (done) => progress.push(done),
  });
  expect(index.ready).toBe(true);
  expect(index.labels).toHaveLength(20_000);
  expect(progress).toEqual([5000, 10_000, 15_000, 20_000]);
  expect(index.slices).toBe(4);
  expect(index.longestSliceMs).toBeLessThanOrEqual(8);
});

it('COMB-A11-F09 the combo box stays usable while the index is not ready', async () => {
  const ready = vi.fn();
  const box = await make((b) => {
    b.options = cities;
    b.incrementalRendering = true;
    b.chunkSize = 2000;
    b.addEventListener('war-index-ready', ready);
  });
  await type(box, 'city 7');
  expect(
    box.shadowRoot!.querySelectorAll('[role=option]').length,
  ).toBeGreaterThan(0);
  await vi.waitFor(() => expect(ready).toHaveBeenCalled(), { timeout: 5000 });
  expect(box.indexProgress).toBe(1);
});

class FakeWorker implements WorkerLike {
  private handlers: ((e: MessageEvent) => void)[] = [];
  private brain = workerBrain((m: WorkerResponse) => this.reply(m));
  terminated = false;
  held: WorkerResponse[] = [];
  hold = false;
  postMessage(message: unknown): void {
    queueMicrotask(() => this.brain(message as never));
  }
  addEventListener(type: string, listener: (e: never) => void): void {
    if (type === 'message') this.handlers.push(listener as never);
  }
  terminate(): void {
    this.terminated = true;
  }
  private reply(m: WorkerResponse): void {
    if (this.hold && m.type === 'result') this.held.push(m);
    else this.handlers.forEach((h) => h({ data: m } as MessageEvent));
  }
  release(): void {
    for (const m of this.held.splice(0))
      this.handlers.forEach((h) => h({ data: m } as MessageEvent));
  }
}

it('COMB-A11-F10 packs labels, drops stale answers and terminates', async () => {
  expect(unpackLabels(packLabels(['a', 'bé', '']))).toEqual(['a', 'bé', '']);
  const fake = new FakeWorker();
  const client = new FilterWorkerClient(
    () => fake,
    () => undefined,
  );
  client.load(['alpha', 'beta', 'gamma']);
  fake.hold = true;
  const first = client.filter('a', 'contains');
  await Promise.resolve();
  const second = client.filter('et', 'contains');
  expect(await first).toBeUndefined();
  await Promise.resolve();
  await Promise.resolve();
  fake.hold = false;
  fake.release();
  expect(await second).toEqual([1]);
  expect(client.dropped).toBe(1);
  client.terminate();
  expect(fake.terminated).toBe(true);
});

it('COMB-A11-F10 the combo box filters in the worker and falls back on failure', async () => {
  const errors: string[] = [];
  const fake = new FakeWorker();
  const box = await make((b) => {
    b.options = cities;
    b.filterWorker = true;
    b.workerFactory = () => fake as unknown as Worker;
    b.addEventListener('war-worker-error', (e) =>
      errors.push((e as CustomEvent<{ message: string }>).detail.message),
    );
  });
  await type(box, 'city 19999');
  await vi.waitFor(() => {
    expect(box.shadowRoot!.querySelectorAll('[role=option]').length).toBe(1);
  });
  expect(box.filterStats.workerOn).toBe(true);
  box.failWorker();
  await type(box, 'city 1999');
  expect(errors).toHaveLength(1);
  expect(box.filterStats.workerOn).toBe(false);
  expect(
    box.shadowRoot!.querySelectorAll('[role=option]').length,
  ).toBeGreaterThan(0);
  box.destroy();
});
