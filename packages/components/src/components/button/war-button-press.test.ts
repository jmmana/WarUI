import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { WarButton } from './war-button.js';

async function make(
  props: Partial<WarButton> = {},
  parent: HTMLElement = document.body,
): Promise<WarButton> {
  const button = new WarButton();
  button.textContent = 'Delete';
  Object.assign(button, props);
  parent.append(button);
  await button.updateComplete;
  return button;
}
const base = (button: WarButton) =>
  button.shadowRoot!.querySelector<HTMLElement>('[part=base]')!;
const pointer = (
  button: WarButton,
  type: string,
  init: PointerEventInit = {},
) =>
  base(button).dispatchEvent(
    new PointerEvent(type, { pointerType: 'mouse', button: 0, ...init }),
  );
const key = (button: WarButton, type: string, k: string) =>
  base(button).dispatchEvent(
    new KeyboardEvent(type, { key: k, cancelable: true }),
  );

beforeEach(() =>
  vi.useFakeTimers({
    toFake: [
      'setTimeout',
      'clearTimeout',
      'setInterval',
      'clearInterval',
      'Date',
    ],
  }),
);
afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

test('A05-F01..F04 one activation with pointer type and ordered lifecycle', async () => {
  const log: string[] = [];
  const button = await make({
    onPressStart: () => log.push('start'),
    onPressUp: () => log.push('up'),
    onPressEnd: () => log.push('end'),
    onPressChange: (pressed) => log.push(`change:${pressed}`),
    onActivate: (event) => log.push(`activate:${event.pointerType}`),
    pressedClassName: 'down',
  });
  pointer(button, 'pointerdown', { pointerType: 'pen' });
  await button.updateComplete;
  expect(base(button).classList.contains('down')).toBe(true);
  pointer(button, 'pointerup');
  button.click();
  expect(log).toEqual([
    'start',
    'change:true',
    'up',
    'end',
    'change:false',
    'activate:pen',
  ]);
  log.length = 0;
  key(button, 'keydown', 'Enter');
  expect(log.at(-1)).toBe('activate:keyboard');
  button.click();
  expect(log.at(-1)).toBe('activate:virtual');
});

test('A05-F05/F06 disabled suppression and drag or scroll cancellation', async () => {
  const start = vi.fn();
  const disabled = await make({ softDisabled: true, onPressStart: start });
  pointer(disabled, 'pointerdown');
  expect(start).not.toHaveBeenCalled();
  const activate = vi.fn();
  const cancel = vi.fn();
  const button = await make({ onActivate: activate, onPressCancel: cancel });
  pointer(button, 'pointerdown', { pointerType: 'touch' });
  pointer(button, 'pointermove', { pointerType: 'touch', clientX: 40 });
  button.click();
  expect(cancel).toHaveBeenCalledOnce();
  expect(activate).not.toHaveBeenCalled();
});

test('A05-F07..F09 double click, debounce and throttle', async () => {
  const reasons: string[] = [];
  const activate = vi.fn();
  const guarded = await make({
    doubleClickGuard: 300,
    onActivate: activate,
    onActivateIgnored: (event) => reasons.push(event.reason),
  });
  guarded.click();
  guarded.click();
  guarded.doubleClickGuard = 0;
  guarded.throttleMs = 100;
  guarded.click();
  expect(reasons).toEqual(['double-click', 'throttle']);
  expect(activate).toHaveBeenCalledOnce();
  const both = vi.fn();
  const debounced = await make({
    debounceMs: 100,
    debounceMode: 'both',
    onActivate: both,
  });
  debounced.click();
  debounced.click();
  debounced.click();
  vi.advanceTimersByTime(100);
  expect(both).toHaveBeenCalledTimes(2);
});

test('A05-F10/F11 pending lock and submit guard', async () => {
  const reasons: string[] = [];
  const settled = vi.fn();
  let reject!: (error: Error) => void;
  const button = await make({
    onActivate: () => new Promise((_, no) => (reject = no)),
    onActivateIgnored: (event) => reasons.push(event.reason),
    onSettled: settled,
  });
  button.click();
  await button.updateComplete;
  button.click();
  expect(reasons).toEqual(['pending']);
  const error = new Error('no');
  reject(error);
  await Promise.resolve();
  await Promise.resolve();
  expect(settled).toHaveBeenCalledWith(error);
  const form = document.createElement('form');
  document.body.append(form);
  const submits = vi.fn((event: Event) => event.preventDefault());
  form.addEventListener('submit', submits);
  const submit = await make({ type: 'submit', submitGuard: true }, form);
  submit.click();
  submit.click();
  expect(submits).toHaveBeenCalledOnce();
  form.reset();
  submit.click();
  expect(submits).toHaveBeenCalledTimes(2);
});

test('A05-F12/F13 long press and hold to confirm', async () => {
  const long = vi.fn();
  const activate = vi.fn();
  const button = await make({
    longPressMs: 500,
    onLongPress: long,
    onActivate: activate,
  });
  pointer(button, 'pointerdown');
  vi.advanceTimersByTime(500);
  pointer(button, 'pointerup');
  button.click();
  expect(long).toHaveBeenCalledOnce();
  expect(activate).not.toHaveBeenCalled();
  const done = vi.fn();
  const early = vi.fn();
  const held = await make({
    holdToConfirmMs: 200,
    onActivate: done,
    onHoldCancel: early,
  });
  key(held, 'keydown', ' ');
  vi.advanceTimersByTime(100);
  key(held, 'keyup', ' ');
  expect(early).toHaveBeenCalledOnce();
  expect(done).not.toHaveBeenCalled();
  key(held, 'keydown', ' ');
  held.click();
  vi.advanceTimersByTime(300);
  expect(done).toHaveBeenCalledOnce();
});

test('A05-F14/F15 ripple and opt in haptics', async () => {
  const vibrate = vi.fn();
  Object.defineProperty(navigator, 'vibrate', {
    value: vibrate,
    configurable: true,
  });
  const button = await make({ ripple: true, haptic: true });
  pointer(button, 'pointerdown');
  const ripple = base(button).querySelector('[part=ripple]')!;
  expect(ripple.getAttribute('aria-hidden')).toBe('true');
  pointer(button, 'pointerup');
  button.click();
  expect(vibrate).toHaveBeenCalledOnce();
  expect(WarButton.isHapticSupported()).toBe(true);
});

test('A05-F16..F18 two step, popover and beforeActivate', async () => {
  const activate = vi.fn();
  const closeArmedConfirm = vi.fn();
  const two = await make({
    confirmMode: 'two-step',
    onActivate: activate,
    onConfirmDisarm: closeArmedConfirm,
  });
  two.click();
  expect(activate).not.toHaveBeenCalled();
  vi.advanceTimersByTime(4000);
  expect(closeArmedConfirm).toHaveBeenCalledWith('timeout');
  two.click();
  two.click();
  expect(activate).toHaveBeenCalledOnce();
  const popped = vi.fn();
  const pop = await make({ confirmMode: 'popover', onActivate: popped });
  pop.click();
  await pop.updateComplete;
  expect(popped).not.toHaveBeenCalled();
  pop.shadowRoot!.querySelector<HTMLElement>('[data-accept]')!.click();
  expect(popped).toHaveBeenCalledOnce();
  const veto = vi.fn();
  const never = vi.fn();
  const hook = await make({
    onBeforeActivate: () => Promise.resolve(false),
    onActivate: never,
    onActivateVetoed: veto,
  });
  hook.click();
  await Promise.resolve();
  expect(veto).toHaveBeenCalledWith({ reason: 'false', error: undefined });
  expect(never).not.toHaveBeenCalled();
});

test('A05-F19..F21 propagation, cancelable press and programmatic API', async () => {
  const card = document.createElement('div');
  document.body.append(card);
  const parent = vi.fn();
  card.addEventListener('click', parent);
  const activate = vi.fn();
  const button = await make(
    { propagation: 'stop', onActivate: activate },
    card,
  );
  button.click();
  expect(parent).not.toHaveBeenCalled();
  expect(await button.activate()).toBe(true);
  expect(await button.press()).toBe(true);
  button.disabled = true;
  expect(await button.activate()).toBe(false);
  expect(activate).toHaveBeenCalledTimes(3);
  const blocked = vi.fn();
  const prevented = await make({
    onPressStart: (event) => event.preventDefault(),
    onActivate: blocked,
  });
  pointer(prevented, 'pointerdown');
  prevented.click();
  expect(blocked).not.toHaveBeenCalled();
});
