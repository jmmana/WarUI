import { LitElement } from 'lit';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FocusRestoreController } from './focus-restore.js';
import {
  DEFAULT_CLEAR_BUTTON_LABEL,
  applyAutoFocus,
  applyPlaceholder,
  clearQuery,
  createClearButton,
  isClearVisible,
  resolvePlaceholder,
} from './search-input.js';

class SearchInputTestHost extends LitElement {}
customElements.define('search-input-test-host', SearchInputTestHost);

afterEach(() => document.body.replaceChildren());

function palette(): {
  dialog: HTMLElement;
  input: HTMLInputElement;
  trigger: HTMLButtonElement;
} {
  const trigger = document.createElement('button');
  const dialog = document.createElement('div');
  const input = document.createElement('input');
  dialog.append(input);
  document.body.append(trigger, dialog);
  return { dialog, input, trigger };
}

describe('search input placeholder', () => {
  it('renders the placeholder attribute with the configured string', () => {
    const { input } = palette();
    applyPlaceholder(input, 'Search or type > for commands…');
    expect(input.getAttribute('placeholder')).toBe(
      'Search or type > for commands…',
    );
  });

  it('renders no attribute for an empty or undefined placeholder', () => {
    const { input } = palette();
    applyPlaceholder(input, 'Search');
    applyPlaceholder(input, '');
    expect(input.hasAttribute('placeholder')).toBe(false);
    applyPlaceholder(input, 'Search');
    applyPlaceholder(input, undefined);
    expect(input.hasAttribute('placeholder')).toBe(false);
    expect(resolvePlaceholder('')).toBeUndefined();
    expect(resolvePlaceholder(undefined)).toBeUndefined();
  });

  it('never becomes the value and keeps HTML-like text literal', () => {
    const { input } = palette();
    applyPlaceholder(input, '<b>bold</b> & more');
    expect(input.value).toBe('');
    expect(input.getAttribute('placeholder')).toBe('<b>bold</b> & more');
    expect(input.parentElement?.querySelector('b')).toBeNull();
  });
});

describe('search input autofocus and focus restore', () => {
  it('focuses the input when autoFocus is true', () => {
    const { dialog, input } = palette();
    const focused = applyAutoFocus({ autoFocus: true, dialog, input });
    expect(document.activeElement).toBe(input);
    expect(focused).toBe(input);
  });

  it('does not move focus into the input when autoFocus is false', () => {
    const { dialog, input, trigger } = palette();
    trigger.focus();
    const focused = applyAutoFocus({
      autoFocus: false,
      modal: false,
      dialog,
      input,
    });
    expect(focused).toBeUndefined();
    expect(document.activeElement).toBe(trigger);
  });

  it('keeps focus on the dialog in modal mode without autoFocus', () => {
    const { dialog, input } = palette();
    applyAutoFocus({ autoFocus: false, modal: true, dialog, input });
    expect(document.activeElement).toBe(dialog);
  });

  it('restores focus to the trigger after close', () => {
    const { dialog, input, trigger } = palette();
    const host = new SearchInputTestHost();
    document.body.append(host);
    const restore = new FocusRestoreController(host);
    trigger.focus();
    restore.capture();
    applyAutoFocus({ dialog, input });
    expect(document.activeElement).toBe(input);
    dialog.hidden = true;
    restore.restore();
    expect(document.activeElement).toBe(trigger);
  });

  it('falls back to the body when the trigger was removed', () => {
    const { dialog, input, trigger } = palette();
    const host = new SearchInputTestHost();
    document.body.append(host);
    const restore = new FocusRestoreController(host);
    trigger.focus();
    restore.capture();
    applyAutoFocus({ dialog, input });
    trigger.remove();
    dialog.remove();
    expect(() => restore.restore()).not.toThrow();
    expect(document.activeElement).toBe(document.body);
  });

  it('does not restore focus when restoreFocus is false', () => {
    const { dialog, input, trigger } = palette();
    const host = new SearchInputTestHost();
    document.body.append(host);
    const restore = new FocusRestoreController(host);
    trigger.focus();
    restore.capture();
    applyAutoFocus({ dialog, input });
    restore.restore(undefined, { restoreFocus: false });
    expect(document.activeElement).toBe(input);
  });
});

describe('search input clear button', () => {
  it('is hidden when the query is empty or clearable is false', () => {
    expect(isClearVisible({ clearable: true, query: '' })).toBe(false);
    expect(isClearVisible({ clearable: false, query: 'theme' })).toBe(false);
    expect(isClearVisible({ clearable: true, query: 'theme' })).toBe(true);
    expect(isClearVisible({ query: 'theme' })).toBe(true);
  });

  it('is a native button with a label and no tab stop', () => {
    const button = createClearButton(document);
    expect(button.tagName).toBe('BUTTON');
    expect(button.type).toBe('button');
    expect(button.getAttribute('aria-label')).toBe(DEFAULT_CLEAR_BUTTON_LABEL);
    expect(button.getAttribute('tabindex')).toBe('-1');
    expect(createClearButton(document, 'Reset').getAttribute('aria-label')).toBe(
      'Reset',
    );
  });

  it('clears the query, emits onClear once and keeps focus in the input', () => {
    const { input } = palette();
    input.value = 'theme';
    const onClear = vi.fn();
    const cleared = clearQuery({ input, onClear });
    expect(cleared).toBe(true);
    expect(input.value).toBe('');
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(input);
  });

  it('leaves the query alone when a controlled parent rejects the change', () => {
    const { input } = palette();
    input.value = 'theme';
    const onClear = vi.fn();
    const cancelPending = vi.fn();
    const cleared = clearQuery({
      input,
      setQuery: () => false,
      cancelPending,
      onClear,
    });
    expect(cleared).toBe(false);
    expect(input.value).toBe('theme');
    expect(onClear).not.toHaveBeenCalled();
    expect(cancelPending).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(input);
  });

  it('cancels an in-flight request when clearing', () => {
    const { input } = palette();
    input.value = 'theme';
    const cancelPending = vi.fn();
    clearQuery({ input, cancelPending });
    expect(cancelPending).toHaveBeenCalledTimes(1);
  });
});