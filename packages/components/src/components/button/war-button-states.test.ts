import { afterEach, expect, test, vi } from 'vitest';
import { WarButton } from './war-button.js';
import { resolveButtonState } from './button-state.js';

async function make(attrs: Record<string, string> = {}): Promise<WarButton> {
  const button = new WarButton();
  button.textContent = 'Save';
  for (const [name, value] of Object.entries(attrs))
    button.setAttribute(name, value);
  document.body.append(button);
  await button.updateComplete;
  return button;
}
const base = (button: WarButton) =>
  button.shadowRoot!.querySelector<HTMLElement>('[part=base]')!;
const key = (button: WarButton, type: string, k: string, repeat = false) =>
  base(button).dispatchEvent(
    new KeyboardEvent(type, { key: k, repeat, cancelable: true }),
  );
const settle = async (button: WarButton) => {
  await Promise.resolve();
  await Promise.resolve();
  await button.updateComplete;
};
const clicks = (button: WarButton) => {
  const spy = vi.fn();
  button.addEventListener('war-click', spy);
  return spy;
};

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

test('A04-F01..F03 pressed styling and Enter/Space semantics', async () => {
  const button = await make();
  const spy = clicks(button);
  // A war-click listener loads the activation feature on demand.
  await button.updateComplete;
  key(button, 'keydown', 'Enter');
  key(button, 'keydown', 'Enter', true);
  expect(spy).toHaveBeenCalledTimes(1);
  key(button, 'keydown', ' ');
  await button.updateComplete;
  expect(base(button).hasAttribute('data-pressed')).toBe(true);
  expect(spy).toHaveBeenCalledTimes(1);
  key(button, 'keyup', ' ');
  expect(spy).toHaveBeenCalledTimes(2);
  key(button, 'keydown', ' ');
  key(button, 'keydown', 'Escape');
  key(button, 'keyup', ' ');
  expect(spy).toHaveBeenCalledTimes(2);
});

test('A04-F04 toggleable reflects aria-pressed and controlled mode holds', async () => {
  const plain = await make();
  expect(base(plain).hasAttribute('aria-pressed')).toBe(false);
  const toggle = await make({ toggleable: '' });
  expect(base(toggle).getAttribute('aria-pressed')).toBe('false');
  toggle.click();
  await toggle.updateComplete;
  expect(toggle.selected).toBe(true);
  const controlled = await make({ toggleable: '', controlled: '' });
  controlled.click();
  await controlled.updateComplete;
  expect(base(controlled).getAttribute('aria-pressed')).toBe('false');
});

test('A04-F05..F07 disabled, soft disabled and its reason', async () => {
  const hard = await make({ disabled: '' });
  expect((base(hard) as HTMLButtonElement).disabled).toBe(true);
  const soft = await make({
    'soft-disabled': '',
    'disabled-reason': 'Fill the form first',
  });
  const spy = clicks(soft);
  soft.click();
  expect(spy).not.toHaveBeenCalled();
  expect((base(soft) as HTMLButtonElement).disabled).toBe(false);
  const id = base(soft).getAttribute('aria-describedby')!;
  const tip = soft.shadowRoot!.getElementById(id)!;
  base(soft).dispatchEvent(new FocusEvent('focusin'));
  await soft.updateComplete;
  expect(tip.hidden).toBe(false);
  key(soft, 'keydown', 'Escape');
  await soft.updateComplete;
  expect(tip.hidden).toBe(true);
});

test('A04-F08..F11 loading placement and busy state', async () => {
  const button = await make({ loading: '', 'spinner-placement': 'end' });
  expect(base(button).getAttribute('aria-busy')).toBe('true');
  expect(base(button).dataset.spinnerPlacement).toBe('end');
  expect(button.shadowRoot!.querySelectorAll('[part=spinner]')).toHaveLength(1);
  button.loading = false;
  await button.updateComplete;
  expect(base(button).textContent).not.toContain('Loading');
});

test('A04-F12 spinner delay and minimum duration', async () => {
  const button = await make({
    'spinner-delay': '100',
    'spinner-min-duration': '300',
  });
  vi.useFakeTimers();
  button.loading = true;
  await button.updateComplete;
  expect(button.getState().spinnerVisible).toBe(false);
  vi.advanceTimersByTime(100);
  expect(button.getState().spinnerVisible).toBe(true);
  button.loading = false;
  await button.updateComplete;
  expect(button.getState().spinnerVisible).toBe(true);
  vi.advanceTimersByTime(300);
  expect(button.getState().spinnerVisible).toBe(false);
});

test('A04-F13..F15 promise drives loading then success or error', async () => {
  const ok = await make({ 'success-text': 'Saved' });
  ok.onActivate = () => Promise.resolve();
  ok.click();
  expect(ok.getState().state).toBe('loading');
  await settle(ok);
  expect(ok.getState().state).toBe('success');
  expect(base(ok).textContent).toContain('Saved');
  ok.reset();
  expect(ok.getState().state).toBe('idle');
  const bad = await make();
  bad.errorText = (error) => `Failed: ${String(error)}`;
  bad.onActivate = () => Promise.reject(new Error('offline'));
  bad.click();
  await settle(bad);
  expect(base(bad).textContent).toContain('offline');
  const sync = await make();
  sync.onActivate = () => 1;
  sync.click();
  expect(sync.getState().state).toBe('idle');
});

test('A04-F16 ignore and restart policies', async () => {
  const handler = vi.fn(() => new Promise(() => {}));
  const ignore = await make();
  ignore.onActivate = handler;
  ignore.click();
  ignore.click();
  expect(handler).toHaveBeenCalledTimes(1);
  const restart = await make({ 'pending-policy': 'restart' });
  const signals: AbortSignal[] = [];
  restart.onActivate = (event) => {
    signals.push(event.signal);
    return new Promise(() => {});
  };
  restart.click();
  await restart.updateComplete;
  restart.click();
  expect(signals.map((s) => s.aborted)).toEqual([true, false]);
});

test('A04-F17..F21 read only, precedence, API and cancelable events', async () => {
  const button = await make({ readonly: '', toggleable: '' });
  button.click();
  expect(button.pressed).toBe(false);
  expect(
    resolveButtonState({
      disabled: false,
      softDisabled: false,
      loading: true,
      feedback: 'error',
      readOnly: true,
      selected: true,
    }),
  ).toBe('loading');
  const sources: string[] = [];
  const api = await make();
  api.addEventListener('war-state-change', (event) =>
    sources.push((event as CustomEvent<{ source: string }>).detail.source),
  );
  // A war-state-change listener loads the state-change feature on demand.
  await api.updateComplete;
  api.setState('success');
  await settle(api);
  expect(sources).toEqual(['api']);
  api.reset();
  api.addEventListener('war-before-state-change', (e) => e.preventDefault());
  expect(api.setState('error')).toBe(false);
  expect(api.getState().state).toBe('idle');
});
