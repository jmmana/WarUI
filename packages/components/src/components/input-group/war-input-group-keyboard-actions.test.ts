import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-input-group.js';
import { createInputGroup } from './__fixtures__/input-group-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('war-input-group keyboard and actions', () => {
  it('adds tags with Enter and separators and removes the last with Backspace', async () => {
    const { g, $, type, key } = await createInputGroup({ pattern: 'tags' });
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
    const { g, $, key } = await createInputGroup({ pattern: 'otp', length: 3 });
    $('[data-part="d2"]').focus();
    key($('[data-part="d2"]'), 'Backspace');
    expect(g.shadowRoot!.activeElement).toBe($('[data-part="d1"]'));
  });

  it('moves focus across parts with arrow keys at the edges', async () => {
    const { g, $, key } = await createInputGroup({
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
    const { g, $, key } = await createInputGroup({
      inputs: [{ name: 'a' }, { name: 'b' }],
    });
    $('[data-part="a"]').focus();
    key($('[data-part="a"]'), 'ArrowRight');
    expect(g.shadowRoot!.activeElement).toBe($('[data-part="a"]'));
  });

  it('follows focusOrder and focuses a part by name', async () => {
    const { g, $ } = await createInputGroup({
      inputs: [{ name: 'a' }, { name: 'b' }],
    });
    g.focusPart('b');
    expect(g.shadowRoot!.activeElement).toBe($('[data-part="b"]'));
    g.focus();
    expect(g.shadowRoot!.activeElement).toBe($('[data-part="a"]'));
  });

  it('submits with Enter through onSubmit when an action label is set', async () => {
    const onSubmit = vi.fn(() => Promise.resolve());
    const { g, $, key } = await createInputGroup({
      actionLabel: 'Go',
      onSubmit,
    });
    key($('[data-part="value"]'), 'Enter');
    await vi.waitFor(() => expect(onSubmit).toHaveBeenCalled());
    await g.updateComplete;
    expect(g.loading).toBe(false);
  });

  it('runs a shortcut action and focuses with the focus shortcut', async () => {
    const { g, $ } = await createInputGroup({
      copyable: true,
      defaultValue: 'q',
      writeClipboard: () => Promise.resolve(),
      shortcuts: { 'ctrl+k': 'copy' },
      focusShortcut: 'ctrl+f',
    });
    const actions: string[] = [];
    g.addEventListener('war-action', (e) =>
      actions.push((e as CustomEvent<{ action: string }>).detail.action),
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
    const { g } = await createInputGroup({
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
    const { g } = await createInputGroup({
      disabled: true,
      generator: () => 'x',
    });
    await g.run('generate');
    expect(g.value).toBe('');
  });

  it('retries a failed voice input', async () => {
    let fail = true;
    const { g } = await createInputGroup({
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
    const { g, type } = await createInputGroup({
      defaultValue: 'd',
      inputs: [{ name: 'value', required: true }],
    });
    await type('value', '');
    expect(g.validate()).toBe(false);
    await type('value', 'z');
    expect(g.validate()).toBe(true);
  });
});
