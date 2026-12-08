import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { add, part } from './backdrop-test-utils.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});
const settle = async (ms = 300): Promise<void> => {
  await vi.advanceTimersByTimeAsync(ms);
};
const has = (el: HTMLElement, name: string): boolean =>
  el.shadowRoot!.querySelector(`[part="${name}"]`) !== null;

test('BACKD-A03-F01/F02 spinner, message and detail update live', async () => {
  const el = await add({
    open: '',
    loading: '',
    message: 'Saving',
    detail: 'Step 1',
  });
  await settle();
  expect(has(el, 'spinner')).toBe(true);
  expect(part(el, 'message').textContent).toBe('Saving');
  expect(part(el, 'detail').textContent).toBe('Step 1');
  el.setAttribute('message', 'Almost');
  await el.updateComplete;
  expect(part(el, 'message').textContent).toBe('Almost');
});

test('BACKD-A03-F03 determinate progress is clamped and throttled', async () => {
  const el = await add({ open: '', loading: '', progress: '10' });
  await settle();
  expect(part(el, 'progress').getAttribute('aria-valuenow')).toBe('10');
  el.progress = 40;
  await el.updateComplete;
  el.progress = 90;
  await el.updateComplete;
  expect(part(el, 'progress').getAttribute('aria-valuenow')).toBe('40');
  await settle(150);
  await el.updateComplete;
  expect(part(el, 'progress').getAttribute('aria-valuenow')).toBe('90');
  el.progress = 400;
  await settle(150);
  await el.updateComplete;
  expect(part(el, 'progress').getAttribute('aria-valuenow')).toBe('100');
});

test('BACKD-A03-F04 cancel appears after the delay and raises war-cancel', async () => {
  const el = await add({ open: '', loading: '', 'cancel-after': '1000' });
  await settle();
  expect(has(el, 'cancel')).toBe(false);
  await settle(1000);
  await el.updateComplete;
  const seen = vi.fn();
  el.addEventListener('war-cancel', seen);
  part(el, 'cancel').click();
  expect(seen).toHaveBeenCalledTimes(1);
});

test('BACKD-A03-F05 timeout shows an error and retry restarts', async () => {
  const el = await add({
    open: '',
    loading: '',
    timeout: '2000',
    'error-message': 'Failed',
  });
  const timeouts = vi.fn();
  const retries = vi.fn();
  el.addEventListener('war-timeout', timeouts);
  el.addEventListener('war-retry', retries);
  await settle(2500);
  await el.updateComplete;
  expect(part(el, 'error').textContent).toBe('Failed');
  part(el, 'retry').click();
  await el.updateComplete;
  expect(retries).toHaveBeenCalledTimes(1);
  expect(has(el, 'error')).toBe(false);
  await settle(2500);
  expect(timeouts).toHaveBeenCalledTimes(2);
});

test('BACKD-A03-F06 min-duration keeps it visible', async () => {
  const el = await add({ 'min-duration': '1000' });
  void el.show();
  await settle();
  void el.hide();
  await settle(300);
  expect(el.state).not.toBe('hidden');
  await settle(1000);
  expect(el.state).toBe('hidden');
});

test('BACKD-A03-F07 region loading covers only the container', async () => {
  const region = document.createElement('div');
  document.body.append(region);
  const el = await add({ open: '', loading: '' }, region);
  el.container = region;
  await el.updateComplete;
  await settle();
  expect(el.scope).toBe('container');
});

test('BACKD-A03-F08 skeleton lines render', async () => {
  const el = await add({ open: '', skeleton: '', 'skeleton-lines': '4' });
  await settle();
  expect(el.shadowRoot!.querySelectorAll('[part=skeleton] .line')).toHaveLength(
    4,
  );
});

test('BACKD-A03-F09 counted loading hides only when all finish', async () => {
  const el = await add({ loading: '' });
  const log: number[] = [];
  el.addEventListener('war-count-change', (e) =>
    log.push((e as CustomEvent<{ pending: number }>).detail.pending),
  );
  el.beginLoading();
  el.beginLoading();
  await settle();
  expect(el.state).toBe('open');
  el.endLoading();
  await settle();
  expect(el.state).toBe('open');
  el.endLoading();
  await settle();
  expect(el.state).toBe('hidden');
  expect(el.pending).toBe(0);
  expect(log).toEqual([1, 2, 1, 0]);
});

test('BACKD-A03-F10 succeed shows a mark then hides', async () => {
  const el = await add({ open: '', loading: '', 'success-duration': '500' });
  await settle();
  const done = el.succeed();
  await el.updateComplete;
  expect(has(el, 'success')).toBe(true);
  await settle(900);
  await expect(done).resolves.toBe(true);
  expect(el.state).toBe('hidden');
});

test('BACKD-A03-F11 steps mark the current one', async () => {
  const el = await add({
    open: '',
    loading: '',
    steps: 'Upload, Process, Save',
    step: '1',
  });
  await settle();
  const items = [...el.shadowRoot!.querySelectorAll('[part=steps] li')];
  expect(items.map((i) => i.getAttribute('aria-current'))).toEqual([
    null,
    'step',
    null,
  ]);
  expect(items[0]!.hasAttribute('data-done')).toBe(true);
});

test('BACKD-A03-F12 container is busy and the live region does not repeat', async () => {
  const region = document.createElement('div');
  document.body.append(region);
  const el = await add({ loading: '', message: 'Saving' }, region);
  el.container = region;
  void el.show();
  await settle();
  expect(region.getAttribute('aria-busy')).toBe('true');
  expect(part(el, 'live').textContent).toBe('Saving');
  el.setAttribute('detail', 'more');
  await el.updateComplete;
  expect(part(el, 'live').textContent).toBe('Saving');
  void el.hide();
  await settle();
  expect(region.hasAttribute('aria-busy')).toBe(false);
});
