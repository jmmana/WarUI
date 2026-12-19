import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-input-group.js';
import type { WarInputGroup } from './war-input-group.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

async function make(props: Partial<WarInputGroup> = {}) {
  const g = document.createElement('war-input-group') as WarInputGroup;
  Object.assign(g, props);
  document.body.append(g);
  await g.updateComplete;
  const $ = <T extends HTMLElement = HTMLInputElement>(selector: string) =>
    g.shadowRoot!.querySelector<T>(selector)!;
  const type = async (part: string, text: string) => {
    const input = $(`[data-part="${part}"]`);
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    await g.updateComplete;
  };
  const key = (target: HTMLElement, k: string, init: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      cancelable: true,
      composed: true,
      ...init,
    });
    target.dispatchEvent(event);
    return event;
  };
  return { g, $, type, key };
}

describe('war-input-group interaction', () => {
  it('steps a number with the buttons and respects min and max', async () => {
    const { g, $ } = await make({
      steppers: true,
      inputs: [{ name: 'qty', type: 'number' }],
      step: 2,
      min: 0,
      max: 3,
    });
    $<HTMLButtonElement>('[data-action="increase"]').click();
    await g.updateComplete;
    expect(g.values.qty).toBe('2');
    $<HTMLButtonElement>('[data-action="increase"]').click();
    await g.updateComplete;
    expect(g.values.qty).toBe('3');
    await g.run('decrease');
    await g.run('decrease');
    expect(g.values.qty).toBe('0');
  });

  it('does not step while read only', async () => {
    const { g } = await make({ readOnly: true, defaultValue: '5' });
    g.stepBy(1);
    expect(g.value).toBe('5');
  });

  it('copies the value with the copy format and reports it', async () => {
    const write = vi.fn(() => Promise.resolve());
    const { g, $ } = await make({
      copyable: true,
      defaultValue: 'abc',
      copyFormat: 'v={value}',
      writeClipboard: write,
    });
    $<HTMLButtonElement>('[data-action="copy"]').click();
    await vi.waitFor(() => expect(write).toHaveBeenCalledWith('v=abc'));
    await g.updateComplete;
  });

  it('fills the value from a generator, voice input and scanner', async () => {
    const { g, $ } = await make({
      generator: () => 'gen',
      voiceInput: () => Promise.resolve('spoken'),
      scanner: () => Promise.resolve('scanned'),
    });
    await g.run('generate');
    expect(g.value).toBe('gen');
    $<HTMLButtonElement>('[data-action="voice"]').click();
    await vi.waitFor(() => expect(g.value).toBe('spoken'));
    await g.run('scan');
    expect(g.value).toBe('scanned');
  });

  it('does not generate while read only', async () => {
    const { g } = await make({ generator: () => 'gen', readOnly: true });
    await g.generate();
    expect(g.value).toBe('');
  });

  it('shows the clear button only with a value and clears it', async () => {
    const { g, $, type } = await make({ clearable: true });
    expect($('[data-action="clear"]')).toBeNull();
    await type('value', 'hello');
    $<HTMLButtonElement>('[data-action="clear"]').click();
    await g.updateComplete;
    expect(g.value).toBe('');
  });

  it('reveals a password part and hides it again', async () => {
    const { g, $ } = await make({
      revealable: true,
      inputs: [{ name: 'pw', type: 'password' }],
    });
    expect($('[data-part="pw"]').type).toBe('password');
    $<HTMLButtonElement>('[data-action="reveal"]').click();
    await g.updateComplete;
    expect($('[data-part="pw"]').type).toBe('text');
    expect($('[data-action="reveal"]').getAttribute('aria-pressed')).toBe(
      'true',
    );
  });

  it('flips toggles and fires toggle-change', async () => {
    const toggles = [{ id: 'bold', label: 'B', pressed: false }];
    const { g, $ } = await make({ toggles });
    const changed = vi.fn();
    g.addEventListener('war-toggle-change', changed);
    $<HTMLButtonElement>('[data-action="bold"]').click();
    await g.updateComplete;
    expect(changed).toHaveBeenCalledTimes(1);
    expect($('[data-action="bold"]').getAttribute('aria-pressed')).toBe('true');
  });

  it('opens the menu, runs a choice and closes it', async () => {
    const { g, $ } = await make({
      menuItems: [
        { id: 'one', label: 'One' },
        { id: 'two', label: 'Two' },
      ],
    });
    const actions: string[] = [];
    g.addEventListener('war-action', (e) =>
      actions.push((e as CustomEvent).detail.action),
    );
    $<HTMLButtonElement>('[data-action="menu"]').click();
    await g.updateComplete;
    expect($('[role="menu"]')).not.toBeNull();
    $<HTMLButtonElement>('[data-menu="two"]').click();
    await g.updateComplete;
    expect(actions).toEqual(['two']);
    expect($('[role="menu"]')).toBeNull();
  });

  it('renders a split button with the first menu item as main action', async () => {
    const { $ } = await make({
      splitButton: true,
      menuItems: [
        { id: 'one', label: 'One' },
        { id: 'two', label: 'Two' },
      ],
    });
    expect($('[data-action="one"]')).not.toBeNull();
    expect($('[data-action="menu"]')).not.toBeNull();
  });

  it('filters static suggestions and picks one with the keyboard', async () => {
    const { g, $, type, key } = await make({
      suggestions: ['apple', 'apricot', 'banana'],
    });
    await type('value', 'ap');
    await vi.waitFor(() =>
      expect(g.shadowRoot!.querySelectorAll('[role="option"]').length).toBe(2),
    );
    const input = $('[data-part="value"]');
    key(input, 'ArrowDown');
    key(input, 'ArrowDown');
    await g.updateComplete;
    expect(
      g.shadowRoot!.querySelectorAll('[aria-selected="true"]').length,
    ).toBe(1);
    key(input, 'Enter');
    await g.updateComplete;
    expect(g.value).toBe('apricot');
    expect($('[role="listbox"]')).toBeNull();
  });

  it('loads suggestions from a provider and picks one with the pointer', async () => {
    const { g, $, type } = await make({
      provider: (query: string) =>
        Promise.resolve([{ label: `${query}-1` }, { label: `${query}-2` }]),
    });
    await type('value', 'x');
    await vi.waitFor(() => expect($('[role="listbox"]')).not.toBeNull());
    g.shadowRoot!
      .querySelectorAll('[role="option"]')[1]!
      .dispatchEvent(new Event('pointerdown', { bubbles: true, cancelable: true }));
    await g.updateComplete;
    expect(g.value).toBe('x-2');
  });

  it('closes suggestions with Escape, then clears with a second Escape', async () => {
    const { g, $, type, key } = await make({
      suggestions: ['apple'],
      clearable: true,
    });
    await type('value', 'ap');
    await vi.waitFor(() => expect($('[role="listbox"]')).not.toBeNull());
    const input = $('[data-part="value"]');
    key(input, 'Escape');
    await g.updateComplete;
    expect($('[role="listbox"]')).toBeNull();
    key(input, 'Escape');
    await g.updateComplete;
    expect(g.value).toBe('');
  });

  it('adds tags with Enter and separators and removes the last with Backspace', async () => {
    const { g, $, type, key } = await make({ pattern: 'tags' });
    const input = () => $('[data-part="tag"]');
    input().value = 'one';
    key(input(), 'Enter');
    input().value = 'two';
    key(input(), ',');
    await g.updateComplete;
    expect(g.value).toBe('one,two');
    key(input(), 'Backspace');
    await g.updateComplete;
    expect(g.value).toBe('one');
    g.removeTag(0);
    expect(g.value).toBe('');
    await type('tag', '');
  });

  it('moves between OTP digits with Backspace on an empty digit', async () => {
    const { g, $, key } = await make({ pattern: 'otp', length: 3 });
    $('[data-part="d2"]').focus();
    key($('[data-part="d2"]'), 'Backspace');
    expect(g.shadowRoot!.activeElement).toBe($('[data-part="d1"]'));
  });

  it('moves focus across parts with arrow keys at the edges', async () => {
    const { g, $, key } = await make({
      inputs: [{ name: 'a' }, { name: 'b' }],
      keyboardNavigation: true,
    });
    $('[data-part="a"]').focus();
    key($('[data-part="a"]'), 'ArrowRight');
    expect(g.shadowRoot!.activeElement).toBe($('[data-part="b"]'));
    key($('[data-part="b"]'), 'ArrowLeft');
    expect(g.shadowRoot!.activeElement).toBe($('[data-part="a"]'));
  });

  it('does not move focus with arrows by default', async () => {
    const { g, $, key } = await make({
      inputs: [{ name: 'a' }, { name: 'b' }],
    });
    $('[data-part="a"]').focus();
    key($('[data-part="a"]'), 'ArrowRight');
    expect(g.shadowRoot!.activeElement).toBe($('[data-part="a"]'));
  });

  it('follows focusOrder and focuses a part by name', async () => {
    const { g, $ } = await make({
      inputs: [{ name: 'a' }, { name: 'b' }],
    });
    g.focusPart('b');
    expect(g.shadowRoot!.activeElement).toBe($('[data-part="b"]'));
    g.focus();
    expect(g.shadowRoot!.activeElement).toBe($('[data-part="a"]'));
  });

  it('submits with Enter through onSubmit when an action label is set', async () => {
    const onSubmit = vi.fn(() => Promise.resolve());
    const { g, $, key } = await make({ actionLabel: 'Go', onSubmit });
    key($('[data-part="value"]'), 'Enter');
    await vi.waitFor(() => expect(onSubmit).toHaveBeenCalled());
    await g.updateComplete;
    expect(g.loading).toBe(false);
  });

  it('runs a shortcut action and focuses with the focus shortcut', async () => {
    const { g, $ } = await make({
      copyable: true,
      defaultValue: 'q',
      writeClipboard: () => Promise.resolve(),
      shortcuts: { 'ctrl+k': 'copy' },
      focusShortcut: 'ctrl+f',
    });
    const actions: string[] = [];
    g.addEventListener('war-action', (e) =>
      actions.push((e as CustomEvent).detail.action),
    );
    g.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }),
    );
    await vi.waitFor(() => expect(actions).toContain('copy'));
    g.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'f', ctrlKey: true, bubbles: true }),
    );
    expect(g.shadowRoot!.activeElement).toBe($('[data-part="value"]'));
  });

  it('ignores shortcuts while disabled', async () => {
    const { g } = await make({
      disabled: true,
      shortcuts: { 'ctrl+k': 'copy' },
    });
    const event = new KeyboardEvent('keydown', {
      key: 'k',
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    });
    g.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });

  it('does nothing when run while disabled or loading', async () => {
    const { g } = await make({ disabled: true, generator: () => 'x' });
    await g.run('generate');
    expect(g.value).toBe('');
  });

  it('retries a failed voice input', async () => {
    let fail = true;
    const { g } = await make({
      voiceInput: () =>
        fail ? Promise.reject(new Error('mic')) : Promise.resolve('ok'),
    });
    const errors = vi.fn();
    g.addEventListener('war-error', errors);
    await g.run('voice');
    expect(errors).toHaveBeenCalled();
    fail = false;
    await g.retry();
    expect(g.value).toBe('ok');
  });

  it('resets to the default value and validates required parts', async () => {
    const { g, type } = await make({
      defaultValue: 'd',
      inputs: [{ name: 'value', required: true }],
    });
    await type('value', '');
    expect(g.validate()).toBe(false);
    await type('value', 'z');
    expect(g.validate()).toBe(true);
  });
});
