import { afterEach, expect, test, vi } from 'vitest';
import { WarSpinner } from './war-spinner.js';
import {
  clearPersisted,
  defaultEtaEstimator,
  formatEta,
  normalizeSteps,
  pushSample,
} from './spinner-control.js';
import { WarSpinnerService, warSpinnerService } from './spinner-service.js';

async function add(
  attributes: Record<string, string> = {},
  parent: HTMLElement = document.body,
): Promise<WarSpinner> {
  const spinner = new WarSpinner();
  for (const [name, value] of Object.entries(attributes))
    spinner.setAttribute(name, value);
  parent.append(spinner);
  await spinner.updateComplete;
  return spinner;
}

function record(spinner: WarSpinner, ...names: string[]) {
  const log: { type: string; detail: Record<string, unknown> }[] = [];
  for (const name of names)
    spinner.addEventListener(`war-${name}`, (event) =>
      log.push({
        type: name,
        detail: (event as CustomEvent<Record<string, unknown>>).detail,
      }),
    );
  return log;
}

function text(spinner: WarSpinner, selector: string): string {
  return spinner.shadowRoot?.querySelector(selector)?.textContent?.trim() ?? '';
}

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
  sessionStorage.clear();
});

// SPIN-A04-F01 Active flag
test('the active flag controls visibility and the busy state', async () => {
  const spinner = await add({ active: 'false' });
  expect(spinner.active).toBe(false);
  expect(spinner.getAttribute('active')).toBe('false');
  expect(spinner.getAttribute('aria-busy')).toBe('false');
  spinner.active = true;
  await spinner.updateComplete;
  expect(spinner.getAttribute('aria-busy')).toBe('true');
  expect(spinner.getAttribute('active')).toBe('');
});

test('show() and hide() mirror the property and events fire after the change', async () => {
  const spinner = await add();
  const seen: boolean[] = [];
  spinner.addEventListener('war-hide', () => seen.push(spinner.active));
  await spinner.hide();
  expect(spinner.active).toBe(false);
  expect(seen).toEqual([false]);
  await spinner.hide();
  expect(seen).toHaveLength(1);
  await spinner.show();
  expect(spinner.active).toBe(true);
});

test('changes before mount and inside hidden parents work', async () => {
  const spinner = new WarSpinner();
  const log = record(spinner, 'show', 'hide');
  void spinner.hide();
  document.body.append(spinner);
  await spinner.updateComplete;
  expect(spinner.active).toBe(false);
  expect(log).toEqual([]);
  const parent = document.createElement('div');
  parent.hidden = true;
  document.body.append(parent);
  const inner = await add({}, parent);
  const innerLog = record(inner, 'hide');
  await inner.hide();
  expect(innerLog).toHaveLength(1);
});

// SPIN-A04-F07 Lifecycle events
test('show and hide fire once per change with reason and elapsed time', async () => {
  vi.useFakeTimers();
  const spinner = await add({ active: 'false' });
  const log = record(spinner, 'show', 'hide');
  await spinner.show('route');
  vi.advanceTimersByTime(250);
  await spinner.hide('done');
  expect(log).toEqual([
    { type: 'show', detail: { reason: 'route', elapsed: 0 } },
    { type: 'hide', detail: { reason: 'done', elapsed: 250 } },
  ]);
});

test('rapid toggles settle to one event and listeners can be removed', async () => {
  const spinner = await add();
  const log = record(spinner, 'show', 'hide');
  spinner.active = false;
  spinner.active = true;
  await spinner.updateComplete;
  expect(log).toEqual([]);
  const listener = vi.fn();
  spinner.addEventListener('war-hide', listener);
  spinner.removeEventListener('war-hide', listener);
  await spinner.hide();
  expect(listener).not.toHaveBeenCalled();
});

test('timeout fires once and events do not move focus', async () => {
  vi.useFakeTimers();
  const button = document.createElement('button');
  document.body.append(button);
  button.focus();
  const spinner = await add({ timeout: '1000' });
  const log = record(spinner, 'timeout');
  vi.advanceTimersByTime(5000);
  expect(log).toEqual([{ type: 'timeout', detail: { reason: 'timeout', elapsed: 1000 } }]);
  expect(document.activeElement).toBe(button);
});

test('a destroyed spinner fires nothing and clears its timers', async () => {
  vi.useFakeTimers();
  const spinner = await add({ timeout: '1000' });
  const log = record(spinner, 'timeout', 'hide');
  spinner.remove();
  vi.advanceTimersByTime(5000);
  expect(log).toEqual([]);
});

test('mode changes are reported', async () => {
  const spinner = await add();
  const log = record(spinner, 'modechange');
  spinner.determinate = true;
  await spinner.updateComplete;
  expect(log).toEqual([{ type: 'modechange', detail: { determinate: true } }]);
});

// SPIN-A04-F02 Promise-bound loading
test('the spinner follows a promise and ends on success', async () => {
  const spinner = await add({ active: 'false' });
  let resolve: (value: string) => void = () => undefined;
  const result = spinner.trackPromise(
    new Promise<string>((done) => (resolve = done)),
  );
  await spinner.updateComplete;
  expect(spinner.active).toBe(true);
  expect(spinner.pending).toBe(1);
  resolve('ok');
  await expect(result).resolves.toBe('ok');
  await spinner.updateComplete;
  expect(spinner.active).toBe(false);
  expect(spinner.settled).toEqual({ status: 'fulfilled', value: 'ok' });
});

test('a rejection also ends it and still reaches the caller', async () => {
  const spinner = await add({ active: 'false' });
  const failure = new Error('nope');
  await expect(spinner.trackPromise(Promise.reject(failure))).rejects.toBe(failure);
  await spinner.updateComplete;
  expect(spinner.active).toBe(false);
  expect(spinner.settled).toEqual({ status: 'rejected', reason: failure });
});

test('already settled and many promises are handled', async () => {
  const spinner = await add({ active: 'false' });
  await spinner.trackPromise(Promise.resolve(1));
  await spinner.updateComplete;
  expect(spinner.active).toBe(false);
  let release: () => void = () => undefined;
  const slow = new Promise<void>((done) => (release = done));
  void spinner.trackPromise(slow);
  await spinner.trackPromise(Promise.resolve(2));
  await spinner.updateComplete;
  expect(spinner.active).toBe(true);
  expect(spinner.pending).toBe(1);
  release();
  await slow;
  await spinner.updateComplete;
  expect(spinner.active).toBe(false);
});

test('a tracked result is announced once through the outcome message', async () => {
  const spinner = await add({
    'active': 'false',
    'track-outcome': '',
    'success-message': 'Saved',
    'error-message': 'Save failed',
  });
  await spinner.trackPromise(Promise.resolve());
  await spinner.updateComplete;
  expect(text(spinner, '[role=status].message')).toBe('Saved');
  expect(text(spinner, '[role=alert]')).toBe('');
  await spinner.trackPromise(Promise.reject(new Error('x'))).catch(() => undefined);
  await spinner.updateComplete;
  expect(text(spinner, '[role=alert]')).toBe('Save failed');
  expect(text(spinner, '[role=status].message')).toBe('');
});

// SPIN-A04-F03 Slow-load escalation
test('escalation steps fire at their thresholds, once, in order', async () => {
  vi.useFakeTimers();
  const spinner = await add({ escalation: '' });
  spinner.escalationSteps = [
    { after: 3000, message: 'Still working' },
    { after: 1000, message: 'One moment' },
  ];
  await spinner.updateComplete;
  const log = record(spinner, 'escalate');
  vi.advanceTimersByTime(1000);
  expect(log.map((entry) => entry.detail.message)).toEqual(['One moment']);
  await spinner.updateComplete;
  expect(text(spinner, '[role=status].message')).toBe('One moment');
  vi.advanceTimersByTime(10000);
  expect(log.map((entry) => entry.detail.message)).toEqual(['One moment', 'Still working']);
  await spinner.updateComplete;
  expect(text(spinner, '[aria-live=polite]')).toBe('Still working');
});

test('default steps apply and a task ending between steps cancels the rest', async () => {
  vi.useFakeTimers();
  const spinner = await add({ escalation: '' });
  const log = record(spinner, 'escalate');
  vi.advanceTimersByTime(10000);
  expect(log).toHaveLength(1);
  await spinner.hide();
  vi.advanceTimersByTime(60000);
  expect(log).toHaveLength(1);
  await spinner.show();
  vi.advanceTimersByTime(10000);
  expect(log).toHaveLength(2);
});

test('zero thresholds fire immediately and invalid steps are dropped', async () => {
  vi.useFakeTimers();
  expect(normalizeSteps([{ after: -1 }, { after: Number.NaN }, null, { after: 0 }])).toEqual([
    { after: 0 },
  ]);
  const spinner = await add({ escalation: '' });
  spinner.escalationSteps = [{ after: 0, message: 'Now' }];
  await spinner.updateComplete;
  const log = record(spinner, 'escalate');
  vi.advanceTimersByTime(0);
  expect(log).toHaveLength(1);
});

// SPIN-A04-F04 Multi-stage progress
test('stages have names and order and moving updates the label and event', async () => {
  const spinner = await add();
  spinner.stages = ['upload', { name: 'validate', label: 'Validate rows' }, 'save'];
  spinner.currentStage = 'upload';
  await spinner.updateComplete;
  const log = record(spinner, 'stagechange');
  expect(spinner.getAttribute('aria-valuetext')).toBe('upload (1 of 3)');
  expect(spinner.getAttribute('role')).toBe('progressbar');
  spinner.currentStage = 'validate';
  await spinner.updateComplete;
  expect(text(spinner, '[role=status].message')).toBe('Validate rows (2 of 3)');
  expect(spinner.getAttribute('aria-valuenow')).toBe('2');
  expect(log[0]?.detail).toMatchObject({ stage: 'validate', index: 1, previous: 'upload', total: 3, skipped: [] });
});

test('skipped, unknown and single stages', async () => {
  const spinner = await add();
  spinner.stages = ['a', 'b', 'c'];
  spinner.currentStage = 'a';
  await spinner.updateComplete;
  const log = record(spinner, 'stagechange');
  spinner.currentStage = 'c';
  await spinner.updateComplete;
  expect(log[0]?.detail.skipped).toEqual(['b']);
  spinner.currentStage = 'zzz';
  await spinner.updateComplete;
  expect(log).toHaveLength(1);
  expect(spinner.getAttribute('role')).toBe('status');
  spinner.stages = ['only'];
  spinner.currentStage = 'only';
  await spinner.updateComplete;
  expect(spinner.getAttribute('aria-valuetext')).toBe('only (1 of 1)');
});

// SPIN-A04-F05 Success and error outcomes
test('success and error show their own marks and message roles', async () => {
  const spinner = await add({ 'outcome-duration': '0' });
  await spinner.showOutcome('success', 'Saved');
  const success = spinner.shadowRoot?.querySelector('.mark path')?.getAttribute('d');
  expect(spinner.getAttribute('outcome')).toBe('success');
  expect(spinner.getAttribute('aria-busy')).toBe('false');
  expect(text(spinner, '[role=status].message')).toBe('Saved');
  await spinner.showOutcome('error', 'Broken');
  const error = spinner.shadowRoot?.querySelector('.mark path')?.getAttribute('d');
  expect(error).not.toBe(success);
  expect(text(spinner, '[role=alert]')).toBe('Broken');
  expect(text(spinner, '[role=status].message')).toBe('');
});

test('the outcome hides after its configurable duration', async () => {
  vi.useFakeTimers();
  const spinner = await add({ 'outcome-duration': '800' });
  const log = record(spinner, 'hide');
  await spinner.showOutcome('success');
  vi.advanceTimersByTime(799);
  expect(spinner.active).toBe(true);
  vi.advanceTimersByTime(1);
  await spinner.updateComplete;
  expect(spinner.active).toBe(false);
  expect(log[0]?.detail.reason).toBe('outcome');
  expect(spinner.outcome).toBeUndefined();
});

test('the outcome can be dismissed early, shown immediately and repeated', async () => {
  vi.useFakeTimers();
  const spinner = await add({ 'active': 'false', 'outcome-duration': '1000' });
  await spinner.showOutcome('success');
  expect(spinner.active).toBe(true);
  vi.advanceTimersByTime(600);
  await spinner.showOutcome('success');
  vi.advanceTimersByTime(600);
  expect(spinner.active).toBe(true);
  await spinner.dismissOutcome();
  expect(spinner.active).toBe(false);
  expect(spinner.outcome).toBeUndefined();
  vi.advanceTimersByTime(5000);
});

test('outcome marks use theme tokens and no literal colours', () => {
  const collect = (item: unknown): string =>
    Array.isArray(item)
      ? item.map(collect).join('\n')
      : String((item as { cssText?: string }).cssText ?? '');
  const css = collect(WarSpinner.styles);
  expect(css).toContain('var(--war-color-danger)');
  expect(css).toContain("outcome='error'");
  expect(css).not.toMatch(/\.mark[^}]*#[0-9a-f]{3,6}/i);
});

// SPIN-A04-F06 Retry on failure
test('retry appears after errors, counts attempts and respects the limit', async () => {
  const spinner = await add({ 'retryable': '', 'max-retries': '2' });
  const log = record(spinner, 'retry');
  expect(spinner.shadowRoot?.querySelector('button.retry')).toBeNull();
  await spinner.showOutcome('error');
  const button = spinner.shadowRoot?.querySelector<HTMLButtonElement>('button.retry');
  expect(button?.textContent?.trim()).toBe('Retry');
  button?.click();
  await spinner.updateComplete;
  expect(spinner.retryCount).toBe(1);
  expect(spinner.getAttribute('outcome')).toBeNull();
  await spinner.showOutcome('error');
  spinner.retry();
  await spinner.showOutcome('error');
  expect(spinner.retryAvailable).toBe(false);
  expect(spinner.shadowRoot?.querySelector('button.retry')).toBeNull();
  expect(spinner.retry()).toBe(false);
  expect(log.map((entry) => entry.detail.attempt)).toEqual([1, 2]);
});

test('without a limit, retry during retry and cancelled retries are safe', async () => {
  const spinner = await add({ retryable: '' });
  await spinner.showOutcome('error');
  spinner.addEventListener('war-retry', (event) => event.preventDefault());
  expect(spinner.retry()).toBe(false);
  expect(spinner.retryCount).toBe(0);
  expect(spinner.retryAvailable).toBe(true);
  const other = await add({ retryable: '' });
  other.addEventListener('war-retry', () => {
    expect(other.retry()).toBe(false);
  });
  await other.showOutcome('error');
  expect(other.retry()).toBe(true);
  expect(other.retryCount).toBe(1);
  await other.showOutcome('success');
  expect(other.retryCount).toBe(0);
});

test('without retryable no retry is offered', async () => {
  const spinner = await add();
  await spinner.showOutcome('error');
  expect(spinner.shadowRoot?.querySelector('button')).toBeNull();
});

// SPIN-A04-F08 Imperative global service
test('the service shows and hides named spinners from outside components', async () => {
  const spinner = await add({ name: 'page' });
  expect(warSpinnerService.has('page')).toBe(true);
  expect(warSpinnerService.hide('page')).toBe(true);
  await spinner.updateComplete;
  expect(spinner.active).toBe(false);
  expect(warSpinnerService.isActive('page')).toBe(false);
  warSpinnerService.hide('page');
  warSpinnerService.show('page');
  await spinner.updateComplete;
  expect(spinner.active).toBe(true);
  spinner.remove();
  expect(warSpinnerService.has('page')).toBe(false);
});

test('service calls before mount are applied, unknown names report false', async () => {
  const service = new WarSpinnerService();
  expect(service.show('late')).toBe(false);
  expect(service.hide('nobody')).toBe(false);
  const target = {
    active: false,
    show: vi.fn(() => Promise.resolve()),
    hide: vi.fn(() => Promise.resolve()),
  };
  service.register('late', target);
  expect(target.show).toHaveBeenCalledWith('service');
  const spinner = new WarSpinner();
  spinner.setAttribute('name', 'before-mount');
  warSpinnerService.hide('before-mount');
  document.body.append(spinner);
  await spinner.updateComplete;
  expect(spinner.active).toBe(false);
  warSpinnerService.show('before-mount');
});

// SPIN-A04-F09 Pause and resume
test('pause keeps the spinner visible, states it in the text and resume continues', async () => {
  const spinner = await add({ label: 'Uploading' });
  spinner.pause();
  await spinner.updateComplete;
  expect(spinner.paused).toBe(true);
  expect(spinner.hasAttribute('paused')).toBe(true);
  expect(spinner.active).toBe(true);
  expect(text(spinner, '.sr-only')).toBe('Uploading (paused)');
  expect(spinner.shadowRoot?.querySelector<HTMLElement>('.stage')?.style.getPropertyValue('--war-spinner-play-state')).toBe('paused');
  spinner.pause();
  spinner.resume();
  await spinner.updateComplete;
  expect(text(spinner, '.sr-only')).toBe('Uploading');
  expect(spinner.shadowRoot?.querySelector<HTMLElement>('.stage')?.style.getPropertyValue('--war-spinner-play-state')).toBe('running');
});

test('pausing before start or while hidden is only a flag', async () => {
  const spinner = new WarSpinner();
  spinner.pause();
  spinner.active = false;
  document.body.append(spinner);
  await spinner.updateComplete;
  expect(spinner.running).toBe(false);
  spinner.resume();
  spinner.active = true;
  await spinner.updateComplete;
  expect(spinner.running).toBe(true);
});

// SPIN-A04-F10 Estimated time remaining
test('the estimate uses recent progress, is configurable and never negative', async () => {
  vi.useFakeTimers();
  const spinner = await add({ 'determinate': '', 'eta-format': 'about {time} left' });
  expect(spinner.eta).toBeUndefined();
  vi.advanceTimersByTime(1000);
  spinner.value = 10;
  await spinner.updateComplete;
  vi.advanceTimersByTime(1000);
  spinner.value = 20;
  await spinner.updateComplete;
  expect(spinner.eta).toBe(8000);
  expect(text(spinner, '.eta')).toBe('about 8 s left');
  expect(spinner.shadowRoot?.querySelector('.eta')?.getAttribute('aria-hidden')).toBe('true');
  spinner.etaEstimator = () => -5;
  expect(spinner.eta).toBe(0);
  spinner.etaEstimator = () => Number.NaN;
  expect(spinner.eta).toBeUndefined();
  expect(formatEta('{seconds}s', 90500)).toBe('91s');
  expect(formatEta('{time}', 125000)).toBe('2 min 5 s');
});

test('spikes are smoothed, stalls and completion are handled', () => {
  const steady = [
    { time: 0, fraction: 0 },
    { time: 1000, fraction: 0.1 },
    { time: 2000, fraction: 0.2 },
  ];
  const spiked = [...steady, { time: 3000, fraction: 0.6 }];
  const base = defaultEtaEstimator(steady, 2000) ?? 0;
  const smoothed = defaultEtaEstimator(spiked, 3000) ?? 0;
  expect(smoothed).toBeGreaterThan((0.4 / 0.4) * 1000 * 0.5);
  expect(smoothed).toBeLessThan(base);
  expect(defaultEtaEstimator([{ time: 0, fraction: 0 }], 0)).toBeUndefined();
  expect(defaultEtaEstimator(steady, 60000)).toBeUndefined();
  expect(defaultEtaEstimator([...steady, { time: 3000, fraction: 1 }], 3000)).toBe(0);
  expect(pushSample(steady, { time: 4000, fraction: 0 })).toHaveLength(1);
});

// SPIN-A04-F11 Task list aggregation
test('overall progress is derived from tasks added at run time', async () => {
  const spinner = await add({ active: 'false' });
  const log = record(spinner, 'taskchange');
  expect(spinner.addTask('a')).toBe(true);
  expect(spinner.addTask('b')).toBe(true);
  expect(spinner.addTask('a')).toBe(false);
  expect(spinner.active).toBe(true);
  spinner.completeTask('a', 1);
  await spinner.updateComplete;
  expect(spinner.taskSummary).toMatchObject({ total: 2, running: 1, done: 1, progress: 0.5 });
  expect(spinner.value).toBe(50);
  expect(text(spinner, '[role=status].message')).toBe('1 of 2 done; 1 running');
  expect(log.length).toBeGreaterThan(2);
  expect(spinner.completeTask('a')).toBe(false);
  expect(spinner.completeTask('missing')).toBe(false);
});

test('failed and slow tasks are listed and finishing together hides the spinner', async () => {
  vi.useFakeTimers();
  const spinner = await add({ 'active': 'false', 'slow-after': '2000' });
  spinner.addTask('x');
  spinner.addTask('y');
  vi.advanceTimersByTime(2000);
  await spinner.updateComplete;
  expect(spinner.taskSummary.slow).toEqual(['x', 'y']);
  expect(text(spinner, '[role=status].message')).toContain('slow: x, y');
  spinner.failTask('x', 'boom');
  spinner.completeTask('y');
  await spinner.updateComplete;
  expect(spinner.taskSummary.failed).toEqual(['x']);
  expect(spinner.outcome).toBe('error');
  expect(text(spinner, '[role=alert]')).toBe('Failed: x');
  expect(spinner.tasks.find((task) => task.name === 'x')?.result).toBe('boom');
});

test('zero tasks have no summary and a clean batch hides', async () => {
  const spinner = await add();
  expect(spinner.taskSummary).toMatchObject({ total: 0, progress: 0 });
  spinner.addTask('only');
  spinner.completeTask('only');
  await spinner.updateComplete;
  expect(spinner.active).toBe(false);
  spinner.addTask('only');
  expect(spinner.tasks).toHaveLength(1);
});

// SPIN-A04-F12 Persistence across navigation
test('state is stored under a key and survives switching views', async () => {
  const first = await add({ persist: '', 'persist-key': 'export' });
  expect(sessionStorage.getItem('warui:spinner:export')).toContain('"active":true');
  first.remove();
  const second = new WarSpinner();
  second.setAttribute('persist', '');
  second.setAttribute('persist-key', 'export');
  const log = record(second, 'restore');
  document.body.append(second);
  await second.updateComplete;
  expect(second.active).toBe(true);
  expect(log).toHaveLength(1);
  expect(text(second, '[role=status].message')).toBe('Loading restored');
  await second.hide();
  const third = await add({ persist: '', 'persist-key': 'export' });
  expect(third.active).toBe(false);
});

test('clearing the key removes the stored state', async () => {
  const spinner = await add({ persist: '', 'persist-key': 'k1' });
  expect(sessionStorage.getItem('warui:spinner:k1')).not.toBeNull();
  spinner.persistKey = '';
  await spinner.updateComplete;
  expect(sessionStorage.getItem('warui:spinner:k1')).toBeNull();
  spinner.persistKey = 'k2';
  await spinner.updateComplete;
  spinner.clearPersistedState();
  expect(sessionStorage.getItem('warui:spinner:k2')).toBeNull();
  clearPersisted('nothing');
});

test('a missing key stores nothing and unavailable storage falls back to memory', async () => {
  await add({ persist: '' });
  expect(sessionStorage.length).toBe(0);
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('quota');
  });
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => null);
  const first = await add({ persist: '', 'persist-key': 'mem' });
  first.remove();
  const second = await add({ persist: '', 'persist-key': 'mem' });
  expect(second.active).toBe(true);
  vi.restoreAllMocks();
  clearPersisted('mem');
});
