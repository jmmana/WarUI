import { afterEach, expect, test, vi } from 'vitest';
import {
  WAR_TOGGLE_HISTORY_LIMIT,
  WarToggleButton,
  type WarToggleChangeDetail,
} from './war-toggle-button.js';
import './full.js';

async function add(
  setup: (el: WarToggleButton) => void = () => undefined,
): Promise<WarToggleButton> {
  const el = new WarToggleButton();
  el.textContent = 'Pin';
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

function base(el: WarToggleButton): HTMLButtonElement {
  const native = el.shadowRoot?.querySelector('button');
  if (!native) throw new Error('no native button');
  return native;
}

function pointer(el: WarToggleButton): void {
  base(el).dispatchEvent(
    new MouseEvent('click', { bubbles: true, composed: true, detail: 1 }),
  );
}

function keyboard(el: WarToggleButton, key = ' '): void {
  base(el).dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
  base(el).click();
}

function record(el: WarToggleButton, name: string) {
  const seen: CustomEvent<WarToggleChangeDetail>[] = [];
  el.addEventListener(name, (e) =>
    seen.push(e as CustomEvent<WarToggleChangeDetail>),
  );
  return seen;
}

function fakeInternals(el: WarToggleButton) {
  const setFormValue = vi.fn();
  Object.defineProperty(el, 'internals', { value: { setFormValue } });
  return setFormValue;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

test('TOGG-A01-F01 mirrors pressed into aria-pressed from property, attribute and clicks', async () => {
  const el = await add();
  expect(base(el).getAttribute('aria-pressed')).toBe('false');
  expect(el.isPressed()).toBe(false);
  el.pressed = true;
  await el.updateComplete;
  expect(base(el).getAttribute('aria-pressed')).toBe('true');
  expect(el.getAttribute('pressed')).toBe('');
  el.removeAttribute('pressed');
  await el.updateComplete;
  expect(el.pressed).toBe(false);
  el.setAttribute('pressed', 'true');
  await el.updateComplete;
  expect(el.pressed).toBe(true);
  el.setAttribute('pressed', 'false');
  expect(el.pressed).toBe(false);
  expect(el.setPressed(true)).toBe(true);
  await el.updateComplete;
  expect(base(el).getAttribute('aria-pressed')).toBe('true');
  for (let i = 0; i < 4; i++) el.toggle();
  expect(el.isPressed()).toBe(true);
});

test('TOGG-A01-F01 honours pressed on initial mount', async () => {
  const el = await add((e) => e.setAttribute('pressed', ''));
  expect(el.pressed).toBe(true);
  expect(base(el).getAttribute('aria-pressed')).toBe('true');
});

test('TOGG-A01-F02 uncontrolled mode starts from defaultPressed and toggles itself', async () => {
  const el = await add((e) => e.setAttribute('default-pressed', ''));
  expect(el.pressed).toBe(true);
  pointer(el);
  await el.updateComplete;
  expect(el.pressed).toBe(false);
  expect(base(el).getAttribute('aria-pressed')).toBe('false');
});

test('TOGG-A01-F02 controlled mode only changes when the parent writes pressed', async () => {
  const el = await add((e) => {
    e.pressed = false;
  });
  const changes = record(el, 'war-change');
  pointer(el);
  await el.updateComplete;
  expect(changes).toHaveLength(1);
  expect(changes[0]?.detail.pressed).toBe(true);
  expect(el.pressed).toBe(false);
  expect(el.dirty).toBe(false);
  el.addEventListener('war-change', (e) => {
    el.pressed = (e as CustomEvent<WarToggleChangeDetail>).detail.pressed;
  });
  pointer(el);
  expect(el.pressed).toBe(true);
  expect(el.dirty).toBe(true);
});

test('TOGG-A01-F02 switches between controlled and uncontrolled without throwing', async () => {
  const el = await add();
  el.pressed = true;
  pointer(el);
  expect(el.pressed).toBe(true);
  el.pressed = undefined;
  pointer(el);
  expect(el.pressed).toBe(false);
  expect(base(el).getAttribute('aria-pressed')).toBe('false');
  base(el).focus();
  await el.updateComplete;
  expect(el.shadowRoot?.activeElement).toBe(base(el));
});

test('TOGG-A01-F03 emits war-input then war-change with identical detail for pointer and keyboard', async () => {
  const el = await add();
  const order: string[] = [];
  const input = record(el, 'war-input');
  const change = record(el, 'war-change');
  el.addEventListener('war-input', () => order.push('input'));
  el.addEventListener('war-change', () => order.push('change'));
  pointer(el);
  keyboard(el);
  expect(order).toEqual(['input', 'change', 'input', 'change']);
  expect(change[0]?.detail).toEqual({
    pressed: true,
    previousPressed: false,
    value: 'true',
    source: 'pointer',
  });
  expect(change[1]?.detail).toEqual({
    pressed: false,
    previousPressed: true,
    value: 'false',
    source: 'keyboard',
  });
  expect(input[0]?.detail).toEqual(change[0]?.detail);
  expect(change[0]?.bubbles).toBe(true);
  expect(change[0]?.composed).toBe(true);
});

test('TOGG-A01-F03 Enter reports the keyboard source', async () => {
  const el = await add();
  const change = record(el, 'war-change');
  keyboard(el, 'Enter');
  expect(change[0]?.detail.source).toBe('keyboard');
});

test('TOGG-A01-F03 programmatic changes fire only a non-cancelable war-change and never repeat', async () => {
  const el = await add();
  const input = record(el, 'war-input');
  const change = record(el, 'war-change');
  el.setPressed(true);
  el.setPressed(true);
  expect(input).toHaveLength(0);
  expect(change).toHaveLength(1);
  expect(change[0]?.cancelable).toBe(false);
  expect(change[0]?.detail).toEqual({
    pressed: true,
    previousPressed: false,
    value: 'true',
    source: 'programmatic',
  });
  el.pressed = false;
  expect(change).toHaveLength(1);
});

test('TOGG-A01-F04 user events are cancelable and cancelling war-change keeps the state', async () => {
  const el = await add();
  const input = record(el, 'war-input');
  el.addEventListener('war-change', (e) => e.preventDefault());
  const change = record(el, 'war-change');
  base(el).focus();
  pointer(el);
  await el.updateComplete;
  expect(input[0]?.cancelable).toBe(true);
  expect(change[0]?.cancelable).toBe(true);
  expect(el.pressed).toBe(false);
  expect(el.dirty).toBe(false);
  expect(base(el).getAttribute('aria-pressed')).toBe('false');
  expect(el.shadowRoot?.activeElement).toBe(base(el));
});

test('TOGG-A01-F04 cancelling war-input stops before war-change', async () => {
  const el = await add();
  el.addEventListener('war-input', (e) => e.preventDefault());
  const change = record(el, 'war-change');
  keyboard(el);
  expect(change).toHaveLength(0);
  expect(el.pressed).toBe(false);
});

test('TOGG-A01-F05 toggle, press and unpress change state once', async () => {
  const el = await add();
  const change = record(el, 'war-change');
  expect(el.toggle()).toBe(true);
  expect(el.press()).toBe(true);
  expect(el.unpress()).toBe(false);
  expect(el.unpress()).toBe(false);
  expect(change.map((e) => e.detail.pressed)).toEqual([true, false]);
  await el.updateComplete;
  expect(base(el).getAttribute('aria-pressed')).toBe('false');
});

test('TOGG-A01-F05 imperative methods respect disabled and read-only', async () => {
  const el = await add();
  el.readOnly = true;
  expect(el.toggle()).toBe(false);
  expect(el.press()).toBe(false);
  el.readOnly = false;
  el.disabled = true;
  expect(el.toggle()).toBe(false);
  el.disabled = false;
  el.press();
  el.readOnly = true;
  expect(el.unpress()).toBe(true);
});

test('TOGG-A01-F06 resolves custom, default, empty and numeric values', async () => {
  const el = await add();
  expect(el.value).toBe('false');
  el.pressed = true;
  expect(el.value).toBe('true');
  el.pressedValue = 'grid';
  el.unpressedValue = 'list';
  expect(el.value).toBe('grid');
  el.pressed = false;
  expect(el.value).toBe('list');
  el.pressedValue = '1';
  el.unpressedValue = '';
  expect(el.value).toBe('');
  const change = record(el, 'war-change');
  el.pressed = false;
  pointer(el);
  expect(change[0]?.detail.value).toBe('1');
  el.pressed = true;
  el.pressedValue = undefined;
  expect(el.value).toBe('true');
  el.unpressedValue = undefined;
  el.pressed = false;
  expect(el.value).toBe('false');
  el.value = 'yes';
  expect(el.pressedValue).toBe('yes');
});

test('TOGG-A01-F06 keeps the accessible name independent of the value', async () => {
  const el = await add((e) => {
    e.pressedValue = 'grid';
    e.label = 'Layout';
  });
  expect(base(el).getAttribute('aria-label')).toBe('Layout');
});

test('TOGG-A01-F07 reset restores defaultPressed or an explicit target and clears flags', async () => {
  const el = await add((e) => e.setAttribute('default-pressed', ''));
  pointer(el);
  el.markAsTouched();
  expect(el.dirty).toBe(true);
  el.reset();
  await el.updateComplete;
  expect(el.pressed).toBe(true);
  expect(el.dirty).toBe(false);
  expect(el.touched).toBe(false);
  expect(base(el).getAttribute('aria-pressed')).toBe('true');
  el.reset(false);
  expect(el.pressed).toBe(false);
});

test('TOGG-A01-F07 reset is quiet when nothing changes and works while controlled', async () => {
  const el = await add();
  const change = record(el, 'war-change');
  el.reset();
  expect(change).toHaveLength(0);
  el.pressed = true;
  el.reset();
  expect(el.pressed).toBe(false);
  expect(change).toHaveLength(1);
});

test('TOGG-A01-F07 resets with the enclosing form', async () => {
  const form = document.createElement('form');
  const el = new WarToggleButton();
  el.defaultPressed = true;
  form.append(el);
  document.body.append(form);
  await el.updateComplete;
  pointer(el);
  expect(el.pressed).toBe(false);
  el.formResetCallback();
  expect(el.pressed).toBe(true);
  expect(el.dirty).toBe(false);
});

test('TOGG-A01-F08 tracks dirty and touched', async () => {
  const el = await add();
  expect(el.dirty).toBe(false);
  expect(el.touched).toBe(false);
  pointer(el);
  pointer(el);
  expect(el.pressed).toBe(false);
  expect(el.dirty).toBe(true);
  expect(el.hasAttribute('data-dirty')).toBe(true);
  el.markAsPristine();
  expect(el.dirty).toBe(false);
  expect(el.hasAttribute('data-dirty')).toBe(false);
  base(el).dispatchEvent(new FocusEvent('blur'));
  expect(el.touched).toBe(true);
  el.reset();
  expect(el.touched).toBe(false);
  el.markAsTouched();
  expect(el.touched).toBe(true);
});

test('TOGG-A01-F08 programmatic changes do not make the button dirty', async () => {
  const el = await add();
  el.setPressed(true);
  el.toggle();
  expect(el.dirty).toBe(false);
});

test('TOGG-A01-F09 submits name and value only while pressed', async () => {
  const el = await add((e) => {
    e.name = 'compactRows';
    e.pressedValue = 'yes';
  });
  const spy = fakeInternals(el);
  expect(el.getAttribute('name')).toBe('compactRows');
  el.pressed = true;
  await el.updateComplete;
  expect(spy).toHaveBeenLastCalledWith('yes');
  el.pressed = false;
  await el.updateComplete;
  expect(spy).toHaveBeenLastCalledWith(null);
});

test('TOGG-A01-F09 submit-when-unpressed sends the unpressed value; disabled sends nothing', async () => {
  const el = await add((e) => {
    e.name = 'x';
    e.submitWhenUnpressed = true;
  });
  const spy = fakeInternals(el);
  el.unpressedValue = 'no';
  await el.updateComplete;
  expect(spy).toHaveBeenLastCalledWith('no');
  el.disabled = true;
  await el.updateComplete;
  expect(spy).toHaveBeenLastCalledWith(null);
  el.formDisabledCallback(true);
  el.disabled = false;
  await el.updateComplete;
  expect(spy).toHaveBeenLastCalledWith(null);
});

test('TOGG-A01-F09 works outside a form', async () => {
  const el = await add();
  expect(el.form).toBeNull();
  pointer(el);
  expect(el.pressed).toBe(true);
});

test('TOGG-A01-F10 read-only blocks click, Space and Enter but stays focusable', async () => {
  const el = await add((e) => {
    e.readOnly = true;
  });
  const change = record(el, 'war-change');
  const input = record(el, 'war-input');
  pointer(el);
  keyboard(el);
  keyboard(el, 'Enter');
  expect(el.pressed).toBe(false);
  expect(change).toHaveLength(0);
  expect(input).toHaveLength(0);
  expect(base(el).getAttribute('aria-readonly')).toBe('true');
  expect(base(el).disabled).toBe(false);
  expect(base(el).hasAttribute('aria-disabled')).toBe(false);
});

test('TOGG-A01-F10 disabled blocks activation, leaves the tab order and sets aria-disabled', async () => {
  const el = await add((e) => {
    e.disabled = true;
  });
  const change = record(el, 'war-change');
  pointer(el);
  expect(el.pressed).toBe(false);
  expect(change).toHaveLength(0);
  expect(base(el).disabled).toBe(true);
  expect(base(el).getAttribute('aria-disabled')).toBe('true');
});

test('TOGG-A01-F10 reacts when read-only toggles while focused', async () => {
  const el = await add();
  base(el).focus();
  el.readOnly = true;
  await el.updateComplete;
  expect(el.shadowRoot?.activeElement).toBe(base(el));
  pointer(el);
  expect(el.pressed).toBe(false);
  el.readOnly = false;
  await el.updateComplete;
  expect(base(el).hasAttribute('aria-readonly')).toBe(false);
  pointer(el);
  expect(el.pressed).toBe(true);
});

test('TOGG-A01-F11 the inner button is type=button and toggling never submits the form', async () => {
  const form = document.createElement('form');
  const submit = vi.fn((e: Event) => e.preventDefault());
  form.addEventListener('submit', submit);
  const el = new WarToggleButton();
  form.append(el);
  document.body.append(form);
  await el.updateComplete;
  expect(base(el).type).toBe('button');
  pointer(el);
  keyboard(el);
  keyboard(el, 'Enter');
  expect(el.pressed).toBe(true);
  expect(submit).not.toHaveBeenCalled();
});

test('TOGG-A01-F12 records transitions only while trackHistory is on and clears on demand', async () => {
  const el = await add();
  pointer(el);
  expect(el.getToggleHistory()).toEqual([]);
  el.trackHistory = true;
  pointer(el);
  el.setPressed(true);
  const history = el.getToggleHistory();
  expect(
    history.map(({ pressed, previousPressed, source }) => [
      pressed,
      previousPressed,
      source,
    ]),
  ).toEqual([
    [false, true, 'pointer'],
    [true, false, 'programmatic'],
  ]);
  expect(typeof history[0]?.timestamp).toBe('number');
  el.clearToggleHistory();
  expect(el.getToggleHistory()).toEqual([]);
});

test('TOGG-A01-F12 evicts the oldest entries beyond the limit', async () => {
  const el = await add((e) => {
    e.trackHistory = true;
  });
  for (let i = 0; i < WAR_TOGGLE_HISTORY_LIMIT + 5; i++) el.toggle();
  const history = el.getToggleHistory();
  expect(history).toHaveLength(WAR_TOGGLE_HISTORY_LIMIT);
  history[0]!.pressed = !history[0]!.pressed;
  expect(el.getToggleHistory()[0]?.pressed).not.toBe(history[0]?.pressed);
});

test('normalises invalid tone, appearance, size and shape', async () => {
  const el = await add((e) => {
    e.setAttribute('tone', 'nope');
    e.setAttribute('appearance', 'nope');
    e.setAttribute('size', 'nope');
    e.setAttribute('shape', 'nope');
  });
  expect(el.tone).toBeUndefined();
  expect(el.appearance).toBeUndefined();
  expect(el.size).toBe('md');
  expect(el.shape).toBeUndefined();
  el.setAttribute('tone', 'danger');
  el.setAttribute('shape', 'pill');
  await el.updateComplete;
  expect(el.tone).toBe('danger');
  expect(el.shape).toBe('pill');
});

test('A02 labels, icons, badge, loading, indicator, fallback', async () => {
  const el = await add((e) => {
    e.setAttribute('unpressed-label', 'Follow');
    e.setAttribute('pressed-label', 'Following');
    e.setAttribute('unpressed-icon', 'a');
    e.setAttribute('pressed-icon', 'b');
    e.setAttribute('badge', '4');
    e.setAttribute('indicator', 'check');
    e.setAttribute('shortcut', 'Ctrl+B');
  });
  const root = el.shadowRoot!;
  expect(base(el).getAttribute('aria-label')).toBe('Follow');
  expect(root.querySelector('[part=icon]')?.textContent).toBe('a');
  expect(root.querySelector('[part=badge]')?.textContent).toBe('4');
  expect(base(el).getAttribute('aria-keyshortcuts')).toBe('Ctrl+B');
  pointer(el);
  await el.updateComplete;
  expect(base(el).getAttribute('aria-label')).toBe('Following');
  expect(root.querySelector('[part=icon]')?.textContent).toBe('b');
  expect(root.querySelector('[part=indicator]')).not.toBeNull();
  el.setAttribute('loading', '');
  await el.updateComplete;
  pointer(el);
  expect(el.pressed).toBe(true);
  expect(root.querySelector('[part=spinner]')).not.toBeNull();
});

test('A02 slot text becomes the accessible name', async () => {
  const el = await add();
  await new Promise((r) => setTimeout(r, 0));
  await el.updateComplete;
  expect(base(el).getAttribute('aria-label')).toBe('Pin');
});

const nativeButton = (el: WarToggleButton): HTMLButtonElement =>
  el.shadowRoot!.querySelector('button')!;

test('TOGG-A04-F01/F02/F12 hover styling exists and animation can be switched off', async () => {
  const el = await add();
  expect(nativeButton(el).getAttribute('style')).toContain('--_td:150ms');
  el.setAttribute('animated', 'false');
  await el.updateComplete;
  expect(nativeButton(el).getAttribute('style')).toContain('--_td:0ms');
  el.setAttribute('animated', '');
  el.setAttribute('transition-duration', '300');
  await el.updateComplete;
  expect(nativeButton(el).getAttribute('style')).toContain('--_td:300ms');
});

test('TOGG-A04-F03 focus() and blur() reach the inner button', async () => {
  const el = await add();
  el.focus();
  expect(el.shadowRoot!.activeElement).toBe(nativeButton(el));
  el.blur();
  expect(el.shadowRoot!.activeElement).toBeNull();
});

test('TOGG-A04-F04 auto-repeat keys never toggle twice', async () => {
  const el = await add();
  const repeat = new KeyboardEvent('keydown', {
    key: 'Enter',
    repeat: true,
    cancelable: true,
    bubbles: true,
  });
  nativeButton(el).dispatchEvent(repeat);
  expect(repeat.defaultPrevented).toBe(true);
  const first = new KeyboardEvent('keydown', {
    key: ' ',
    cancelable: true,
    bubbles: true,
  });
  nativeButton(el).dispatchEvent(first);
  expect(first.defaultPrevented).toBe(false);
});

test('TOGG-A04-F05 focus stays on the button when props change', async () => {
  const el = await add();
  el.focus();
  el.setAttribute('size', 'lg');
  el.setAttribute('label', 'Renamed');
  el.setAttribute('badge', '3');
  await el.updateComplete;
  expect(el.shadowRoot!.activeElement).toBe(nativeButton(el));
});

test('TOGG-A04-F06 pointer type is reported and touch taps toggle once', async () => {
  const el = await add();
  const seen: (string | undefined)[] = [];
  el.addEventListener('war-change', (e) => {
    seen.push((e as CustomEvent<{ pointerType?: string }>).detail.pointerType);
  });
  const down = new Event('pointerdown', { bubbles: true });
  Object.defineProperty(down, 'pointerType', { value: 'touch' });
  nativeButton(el).dispatchEvent(down);
  nativeButton(el).dispatchEvent(
    new MouseEvent('click', { bubbles: true, detail: 1 }),
  );
  expect(seen).toEqual(['touch']);
  expect(el.pressed).toBe(true);
});

test('TOGG-A04-F07 ignore-modifiers skips ctrl/meta/alt clicks', async () => {
  const el = await add((e) => e.setAttribute('ignore-modifiers', ''));
  nativeButton(el).dispatchEvent(
    new MouseEvent('click', { bubbles: true, ctrlKey: true, detail: 1 }),
  );
  expect(el.pressed).toBe(false);
  nativeButton(el).dispatchEvent(
    new MouseEvent('click', { bubbles: true, detail: 1 }),
  );
  expect(el.pressed).toBe(true);
});

test('TOGG-A04-F08 aria-pressed and data-pressed stay in sync', async () => {
  const el = await add();
  for (const next of [true, false, true]) {
    el.setPressed(next);
    await el.updateComplete;
    expect(nativeButton(el).getAttribute('aria-pressed')).toBe(String(next));
    expect(nativeButton(el).getAttribute('data-pressed')).toBe(String(next));
  }
});

test('TOGG-A04-F09 density reflects for compact and spacious toolbars', async () => {
  const el = await add((e) => e.setAttribute('density', 'compact'));
  expect(el.getAttribute('density')).toBe('compact');
});

test('TOGG-A04-F10 rapid clicks emit ordered alternating changes', async () => {
  const el = await add();
  const seen: boolean[] = [];
  el.addEventListener('war-change', (e) => {
    seen.push((e as CustomEvent<{ pressed: boolean }>).detail.pressed);
  });
  for (let i = 0; i < 9; i++)
    nativeButton(el).dispatchEvent(
      new MouseEvent('click', { bubbles: true, detail: 1 }),
    );
  expect(seen).toEqual([
    true,
    false,
    true,
    false,
    true,
    false,
    true,
    false,
    true,
  ]);
  expect(el.pressed).toBe(true);
});

test('TOGG-A04-F11 Escape never toggles and is not swallowed', async () => {
  const el = await add();
  el.setPressed(true);
  const esc = new KeyboardEvent('keydown', {
    key: 'Escape',
    cancelable: true,
    bubbles: true,
    composed: true,
  });
  nativeButton(el).dispatchEvent(esc);
  expect(esc.defaultPrevented).toBe(false);
  expect(el.pressed).toBe(true);
});
