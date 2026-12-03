import { afterEach, expect, it, vi } from 'vitest';
import {
  WarPasswordInput,
  type WarPasswordVisibilityDetail,
} from './war-password-input.js';

async function mount(properties: Partial<WarPasswordInput> = {}) {
  const field = new WarPasswordInput();
  Object.assign(field, properties);
  document.body.append(field);
  await field.updateComplete;
  const root = field.shadowRoot!;
  return {
    field,
    root,
    input: root.querySelector('input')!,
    toggle: () =>
      root.querySelector<HTMLButtonElement>('[part=visibility-button]'),
    clear: () => root.querySelector<HTMLButtonElement>('[part=clear-button]'),
  };
}

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

it('PASS-A01-F01 masks native input and accepts paste without publishing the password', async () => {
  const { field, input, root } = await mount({
    label: 'New password',
    autocomplete: 'new-password',
  });
  const changed = vi.fn<(detail: null) => void>();
  field.addEventListener('war-input', (event) =>
    changed((event as CustomEvent<null>).detail),
  );
  expect(input.type).toBe('password');
  expect(input.autocomplete).toBe('new-password');
  expect(root.querySelector('label')?.htmlFor).toBe(input.id);
  input.value = 'demo<&';
  input.dispatchEvent(
    new InputEvent('input', { inputType: 'insertFromPaste' }),
  );
  expect(field.value).toBe('demo<&');
  expect(changed.mock.calls[0]?.[0]).toBeNull();
  expect(field.hasAttribute('value')).toBe(false);
  expect(root.textContent).not.toContain('demo<&');
});

it('PASS-A01-F02 updates type, emits visibility and restores focus', async () => {
  const { field, toggle, input, root } = await mount({ revealable: true });
  const changed = vi.fn<(detail: WarPasswordVisibilityDetail) => void>();
  field.addEventListener('war-visibility-change', (event) =>
    changed((event as CustomEvent<WarPasswordVisibilityDetail>).detail),
  );
  toggle()!.click();
  await field.updateComplete;
  expect(input.type).toBe('text');
  expect(root.activeElement).toBe(input);
  expect(changed.mock.calls[0]?.[0]).toEqual({ visible: true });
  toggle()!.click();
  await field.updateComplete;
  expect(input.type).toBe('password');
});

it('PASS-A01-F03 supports held keyboard and pointer interactions, including cancellation', async () => {
  const { field, toggle } = await mount({
    revealable: true,
    revealMode: 'hold',
  });
  toggle()!.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
  expect(field.visible).toBe(true);
  toggle()!.dispatchEvent(new KeyboardEvent('keyup', { key: ' ' }));
  expect(field.visible).toBe(false);
  toggle()!.dispatchEvent(new PointerEvent('pointerdown', { button: 2 }));
  expect(field.visible).toBe(false);
  toggle()!.dispatchEvent(new PointerEvent('pointerdown', { button: 0 }));
  expect(field.visible).toBe(true);
  toggle()!.dispatchEvent(new PointerEvent('pointercancel'));
  expect(field.visible).toBe(false);
});

it('PASS-A01-F04 times out and masks on blur with a nonfinite timeout', async () => {
  vi.useFakeTimers();
  const { field, toggle, input } = await mount({
    revealable: true,
    autoHide: 250,
  });
  toggle()!.click();
  await field.updateComplete;
  vi.advanceTimersByTime(250);
  expect(field.visible).toBe(false);
  field.autoHide = Infinity;
  toggle()!.click();
  await field.updateComplete;
  vi.advanceTimersByTime(250);
  expect(field.visible).toBe(true);
  input.dispatchEvent(new FocusEvent('blur'));
  expect(field.visible).toBe(false);
});

it('PASS-A01-F05 previews only a single touch-entered character and clears it after the delay', async () => {
  vi.useFakeTimers();
  const { field, input, root } = await mount({
    value: 'sample',
    showLastChar: 150,
  });
  input.dispatchEvent(
    new PointerEvent('pointerdown', { pointerType: 'touch' }),
  );
  input.value = 'sample!';
  input.setSelectionRange(input.value.length, input.value.length);
  input.dispatchEvent(
    new InputEvent('input', { data: '!', inputType: 'insertText' }),
  );
  await field.updateComplete;
  expect(root.querySelector('.mask')?.textContent?.trim()).toBe('••••••!');
  expect(root.querySelector('.mask')?.getAttribute('aria-hidden')).toBe('true');
  vi.advanceTimersByTime(150);
  await field.updateComplete;
  expect(root.querySelector('.mask')).toBeNull();
  input.value += 'paste';
  input.dispatchEvent(
    new InputEvent('input', { data: 'paste', inputType: 'insertFromPaste' }),
  );
  await field.updateComplete;
  expect(root.querySelector('.mask')).toBeNull();
});

it('PASS-A01-F06 renders one glyph per character and falls back for invalid masks', async () => {
  const { field, input, root } = await mount({ value: 'a👍z', maskChar: '◆' });
  expect(input.type).toBe('password');
  expect(root.querySelector('.mask')?.textContent?.trim()).toBe('◆◆◆');
  field.maskChar = '<>';
  await field.updateComplete;
  expect(root.querySelector('.mask')).toBeNull();
});

it('PASS-A01-F07 provides a decorative slot and translated names when overrides are absent', async () => {
  const { field, toggle, root } = await mount({
    revealable: true,
    showLabel: 'Unmask',
  });
  expect(
    root
      .querySelector('slot[name=toggle]')
      ?.parentElement?.getAttribute('aria-hidden'),
  ).toBe('true');
  expect(toggle()?.getAttribute('aria-label')).toBe('Unmask');
  toggle()!.click();
  await field.updateComplete;
  expect(toggle()?.getAttribute('aria-label')).toBe('Hide password');
});

it('PASS-A01-F08 ignores composing keys and supports focus, shortcut, Escape and blur', async () => {
  const { field, input } = await mount({
    revealShortcut: 'r',
    revealOnFocus: true,
  });
  input.dispatchEvent(new FocusEvent('focus'));
  expect(field.visible).toBe(true);
  input.dispatchEvent(new FocusEvent('blur'));
  expect(field.visible).toBe(false);
  input.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'r', altKey: true, isComposing: true }),
  );
  expect(field.visible).toBe(false);
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'r', altKey: true }));
  expect(field.visible).toBe(true);
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  expect(field.visible).toBe(false);
});

it('PASS-A01-F09 blocks masked transfer and delegates when explicitly allowed', async () => {
  const { field, input } = await mount();
  for (const type of ['copy', 'cut', 'dragstart']) {
    expect(input.dispatchEvent(new Event(type, { cancelable: true }))).toBe(
      false,
    );
  }
  field.allowCopy = true;
  expect(input.dispatchEvent(new Event('copy', { cancelable: true }))).toBe(
    true,
  );
  field.allowCopy = false;
  field.visible = true;
  expect(input.dispatchEvent(new Event('copy', { cancelable: true }))).toBe(
    true,
  );
});

it('PASS-A01-F10 clears, emits without the secret, restores focus and hides the action', async () => {
  const { field, clear, input, root } = await mount({
    value: 'example',
    clearable: true,
  });
  const changed = vi.fn<(detail: null) => void>();
  field.addEventListener('war-input', (event) =>
    changed((event as CustomEvent<null>).detail),
  );
  clear()!.click();
  await field.updateComplete;
  expect(field.value).toBe('');
  expect(input.value).toBe('');
  expect(root.activeElement).toBe(input);
  expect(clear()).toBeNull();
  expect(changed.mock.calls[0]?.[0]).toBeNull();
});

it('PASS-A01-F11 announces Caps Lock and dismisses it for the current session', async () => {
  const { field, input, root } = await mount({ capsLockWarning: true });
  const capsKey = (key: string) => {
    const event = new KeyboardEvent('keydown', { key });
    Object.defineProperty(event, 'getModifierState', { value: () => true });
    input.dispatchEvent(event);
  };
  capsKey('A');
  await field.updateComplete;
  expect(root.querySelector('[role=status]')?.textContent?.trim()).toBe(
    'Caps Lock is on',
  );
  expect(input.getAttribute('aria-describedby')).toBe('caps');
  capsKey('Escape');
  capsKey('B');
  await field.updateComplete;
  expect(root.querySelector('[role=status]')?.textContent?.trim()).toBe('');
});

it('PASS-A01-F12 masks a disabled or read-only field and removes reveal and clear', async () => {
  const { field, input, clear, toggle } = await mount({
    value: 'demo',
    readonly: true,
    visible: true,
    clearable: true,
    revealable: true,
    reason: 'Managed',
  });
  expect(input.readOnly).toBe(true);
  expect(input.disabled).toBe(false);
  expect(input.type).toBe('password');
  expect(input.getAttribute('aria-describedby')).toBe('reason');
  expect(clear()).toBeNull();
  expect(toggle()).toBeNull();
  field.disabled = true;
  await field.updateComplete;
  expect(input.disabled).toBe(true);
});
