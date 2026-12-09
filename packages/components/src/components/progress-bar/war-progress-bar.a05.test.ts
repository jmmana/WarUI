// @vitest-environment happy-dom
import { afterEach, expect, test, vi } from 'vitest';
import type { WarProgressBar } from './war-progress-bar.js';
import './war-progress-bar.js';
import {
  bindProgressTask,
  pollProgress,
  progressQueue,
  streamProgress,
  trackMediaProgress,
  trackProgressEvents,
} from './progress-sources.js';

async function mount(props: Record<string, unknown> = {}) {
  const el = document.createElement('war-progress-bar') as WarProgressBar;
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
async function set(el: WarProgressBar, props: Record<string, unknown>) {
  Object.assign(el, props);
  await el.updateComplete;
}
const q = (el: WarProgressBar, s: string) =>
  el.shadowRoot?.querySelector<HTMLElement>(s);
const bar = (el: WarProgressBar) => q(el, '.track, .sr-only[part="track"]')!;
const aria = (el: WarProgressBar, name: string) =>
  bar(el).getAttribute(`aria-${name}`);
const text = (el: WarProgressBar) => el.shadowRoot?.textContent ?? '';
const key = async (el: WarProgressBar, name: string, shiftKey = false) => {
  bar(el).dispatchEvent(
    new KeyboardEvent('keydown', { key: name, shiftKey, bubbles: true }),
  );
  await el.updateComplete;
};

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

test('PROG-A05-F01 follows upload events', async () => {
  const el = await mount();
  const xhr = new EventTarget();
  const stop = trackProgressEvents(el, xhr);
  xhr.dispatchEvent(
    Object.assign(new Event('progress'), {
      lengthComputable: true,
      loaded: 50,
      total: 200,
    }),
  );
  await el.updateComplete;
  expect(el.snapshot().percent).toBe(25);
  xhr.dispatchEvent(new Event('error'));
  expect(el.status).toBe('error');
  stop();
});

test('PROG-A05-F02 totals a file queue', async () => {
  const queue = progressQueue([
    { name: 'a', size: 100, loaded: 100 },
    { name: 'b', size: 300, loaded: 0 },
  ]);
  expect(queue.value).toBe(25);
  const el = await mount({ remainingItems: queue.remaining });
  expect(text(el)).toContain('1 item left');
});

test('PROG-A05-F03 polls and reads a stream', async () => {
  vi.useFakeTimers();
  const el = await mount();
  let value = 40;
  pollProgress(el, () => (value += 30), 10);
  await vi.advanceTimersByTimeAsync(20);
  expect(el.status).toBe('success');
  el.reset();
  const source = new EventTarget();
  streamProgress(el, source);
  source.dispatchEvent(new MessageEvent('message', { data: '35' }));
  expect(el.value).toBe(35);
});

test('PROG-A05-F04 binds a promise', async () => {
  const el = await mount();
  await bindProgressTask(el, (report) => {
    report(50);
    return Promise.resolve();
  });
  expect(el.status).toBe('success');
  await expect(
    bindProgressTask(el, Promise.reject(new Error('No network'))),
  ).rejects.toThrow('No network');
  expect(el.errorMessage).toBe('No network');
});

test('PROG-A05-F05 follows a wizard and submits its value', async () => {
  const el = await mount({
    name: 'wizard',
    steps: [{ value: 1 }, { value: 1 }],
    currentStep: 0,
  });
  await set(el, { currentStep: 2 });
  expect(el.dataset.state).toBe('complete');
  const form = document.createElement('form');
  document.body.append(form);
  form.append(el);
  const formData = new FormData();
  form.dispatchEvent(Object.assign(new Event('formdata'), { formData }));
  expect(formData.get('wizard')).toBe('2');
});

test('PROG-A05-F06 shows goal completion', async () => {
  const el = await mount({
    value: 3,
    max: 5,
    valueFormat: 'fraction',
    remainingItems: 2,
  });
  expect(aria(el, 'valuetext')).toBe('3 / 5');
  expect(text(el)).toContain('2 items left');
});

test('PROG-A05-F07 mirrors media and seeks it', async () => {
  const el = await mount({ interactive: true });
  const media = Object.assign(new EventTarget(), {
    duration: 200,
    currentTime: 20,
    buffered: { length: 1, end: () => 90 },
  }) as unknown as HTMLMediaElement;
  const stop = trackMediaProgress(el, media);
  await el.updateComplete;
  expect(el.buffer).toBe(90);
  await key(el, 'End');
  expect(media.currentTime).toBe(200);
  stop();
});

test('PROG-A05-F08 reports quota limits', async () => {
  const el = await mount({
    value: 9,
    max: 10,
    limit: 8,
    unit: 'GB',
    valueFormat: 'fraction',
  });
  expect(aria(el, 'valuetext')).toBe('9 / 10 GB, Limit 8, Over limit');
});

test('PROG-A05-F09 emits events', async () => {
  const el = await mount();
  const seen: string[] = [];
  for (const type of ['war-change', 'war-state-change', 'war-complete'])
    el.addEventListener(type, () => seen.push(type));
  el.complete();
  await el.updateComplete;
  expect(seen).toEqual(['war-change', 'war-state-change', 'war-complete']);
});

test('PROG-A05-F10 reports usage only to a local hook', async () => {
  const onUsage = vi.fn();
  const el = await mount({ onUsage });
  await set(el, { value: 10 });
  expect(onUsage).toHaveBeenCalledWith('war-change', { value: 10 });
});

test('PROG-A05-F11 resumes a saved value', async () => {
  const saved = new Map<string, string>();
  const storage = {
    getItem: (k: string) => saved.get(k) ?? null,
    setItem: (k: string, v: string) => void saved.set(k, v),
    removeItem: (k: string) => void saved.delete(k),
  };
  const first = await mount({ persistKey: 'u', storage });
  await set(first, { value: 70 });
  const second = await mount({ persistKey: 'u', storage });
  expect(aria(second, 'valuenow')).toBe('70');
  second.reset();
  expect(saved.has('u')).toBe(false);
});

test('PROG-A05-F12 returns a snapshot', async () => {
  const el = await mount({ value: 10 });
  expect(el.snapshot()).toMatchObject({
    value: 10,
    percent: 10,
    state: 'active',
    text: '10%',
  });
});
