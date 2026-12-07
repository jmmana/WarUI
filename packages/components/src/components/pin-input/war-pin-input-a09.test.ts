import { afterEach, expect, test, vi } from 'vitest';
import {
  PIN_INPUT_REFERENCE_STATES,
  createPinInputFakeClock,
  pinInputTickSubscribers,
} from './pin-input-runtime.js';
import { pastePinInputCode } from './pin-input-testing.js';
import { WarPinInput } from './war-pin-input.js';

async function make(attrs: Record<string, string> = {}): Promise<WarPinInput> {
  const el = new WarPinInput();
  for (const [name, value] of Object.entries(attrs))
    el.setAttribute(name, value);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const cells = (el: WarPinInput): HTMLInputElement[] =>
  Array.from(el.shadowRoot?.querySelectorAll('input') ?? []);

afterEach(() => document.body.replaceChildren());

test('PINI-A09-F01 updates are batched and budgeted', async () => {
  const el = await make();
  const before = el.diagnostics().renders;
  el.value = '1';
  el.hint = 'a';
  el.size = 'lg';
  await el.updateComplete;
  expect(el.diagnostics().renders).toBe(before + 1);
  const slow = vi.fn();
  el.addEventListener('war-perf', slow);
  const now = vi.spyOn(performance, 'now');
  now.mockReturnValueOnce(0).mockReturnValue(50);
  el.renderBudget = 10;
  await el.updateComplete;
  expect(slow).toHaveBeenCalled();
  now.mockRestore();
});

test('PINI-A09-F02 huge pastes are bounded', async () => {
  const el = await make();
  await pastePinInputCode(el, '1'.repeat(100000));
  expect(el.value).toBe('111111');
});

test('PINI-A09-F03 updates reuse nodes and pause stops timers', async () => {
  const el = await make({ 'resend-in': '30' });
  const first = cells(el)[0];
  el.value = '12';
  el.paused = true;
  await el.updateComplete;
  expect(cells(el)[0]).toBe(first);
  expect(el.diagnostics().timer).toBe(false);
});

test('PINI-A09-F04 cleanup and re-attach', async () => {
  const el = await make({ 'expires-in': '30' });
  el.remove();
  expect(pinInputTickSubscribers()).toBe(0);
  document.body.append(el);
  expect(pinInputTickSubscribers()).toBe(1);
  el.destroy();
  expect(pinInputTickSubscribers()).toBe(0);
});

test('PINI-A09-F05 instances share one ticker', async () => {
  const spy = vi.spyOn(globalThis, 'setInterval');
  for (let i = 0; i < 3; i += 1) await make({ 'resend-in': '30' });
  expect(spy).toHaveBeenCalledTimes(1);
  expect(pinInputTickSubscribers()).toBe(3);
  spy.mockRestore();
});

test('PINI-A09-F06 features load on demand', async () => {
  const el = await make();
  expect(await el.loadFeature('theme')).toHaveProperty('PIN_INPUT_TOKENS');
});

test('PINI-A09-F07 errors are contained and retried', async () => {
  const el = await make({ length: '2' });
  let fail = true;
  el.verify = () =>
    fail ? Promise.reject(new Error('offline')) : Promise.resolve(true);
  await pastePinInputCode(el, '12');
  await vi.waitFor(() => expect(el.errorState).toBe('offline'));
  fail = false;
  await el.retry();
  expect(el.state).toBe('success');
});

test('PINI-A09-F08 empty, loading and invalid states', async () => {
  const el = await make({ 'empty-content': 'Waiting', loading: '' });
  expect(el.shadowRoot?.querySelector('[part=empty]')?.textContent).toBe(
    'Waiting',
  );
  await pastePinInputCode(el, '1');
  expect(el.value).toBe('');
  el.loading = false;
  el.invalid = true;
  await el.updateComplete;
  expect(cells(el)[0]?.getAttribute('aria-invalid')).toBe('true');
});

test('PINI-A09-F09 fit mode shrinks with the container', async () => {
  const el = await make({ 'resize-mode': 'fit' });
  expect(el.resizeMode).toBe('fit');
  const css = (WarPinInput.styles as { cssText?: string }[])
    .map((s) => s.cssText ?? '')
    .join('');
  expect(css).toContain('container-type: inline-size');
});

test('PINI-A09-F10 test hooks, snapshot and event log', async () => {
  const el = await make({ 'test-id': 'otp', 'log-events': '' });
  await pastePinInputCode(el, '12');
  expect(cells(el)[1]?.dataset.testid).toBe('otp-1');
  expect(el.getState().filled).toBe(2);
  expect(el.eventLog).toContain('paste');
  expect(JSON.stringify(el.getState())).not.toContain('12');
});

test('PINI-A09-F11 fake clock', async () => {
  const clock = createPinInputFakeClock();
  const el = new WarPinInput();
  el.clock = clock;
  el.expiresIn = 3;
  const expired = vi.fn();
  el.addEventListener('war-expire', expired);
  document.body.append(el);
  await el.updateComplete;
  clock.advance(3);
  expect(expired).toHaveBeenCalledTimes(1);
});

test('PINI-A09-F12 reference states and diagnostics', async () => {
  for (const attrs of Object.values(PIN_INPUT_REFERENCE_STATES))
    expect((await make({ ...attrs })).getState().length).toBe(6);
  expect(Object.keys((await make()).diagnostics())).toContain('history');
});
