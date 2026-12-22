import { afterEach, describe, expect, it, vi } from 'vitest';
import { resolveInitialFocus } from './resolve-initial-focus.js';

function build(): {
  dialog: HTMLElement;
  input: HTMLInputElement;
  item: HTMLButtonElement;
  action: HTMLButtonElement;
} {
  const dialog = document.createElement('div');
  dialog.setAttribute('role', 'dialog');
  const input = document.createElement('input');
  input.value = 'theme';
  const item = document.createElement('button');
  const action = document.createElement('button');
  action.id = 'action';
  dialog.append(input, item, action);
  document.body.append(dialog);
  return { dialog, input, item, action };
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('resolveInitialFocus', () => {
  it('focuses the input by default', () => {
    const { dialog, input } = build();
    expect(resolveInitialFocus({ dialog, input })).toBe(input);
    expect(document.activeElement).toBe(input);
  });

  it('focuses without scrolling the page', () => {
    const { dialog, input } = build();
    const focus = vi.spyOn(input, 'focus');
    resolveInitialFocus({ dialog, input });
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
  });

  it('focuses the first item', () => {
    const { dialog, input, item } = build();
    resolveInitialFocus({ target: 'first-item', dialog, input, firstItem: item });
    expect(document.activeElement).toBe(item);
  });

  it('focuses a custom selector inside the dialog', () => {
    const { dialog, input, action } = build();
    resolveInitialFocus({ target: '#action', dialog, input });
    expect(document.activeElement).toBe(action);
  });

  it('falls back to the input and warns when the selector matches nothing', () => {
    const { dialog, input } = build();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    resolveInitialFocus({ target: '#missing', dialog, input });
    expect(document.activeElement).toBe(input);
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('treats an invalid selector as no match', () => {
    const { dialog, input } = build();
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    resolveInitialFocus({ target: '###', dialog, input });
    expect(document.activeElement).toBe(input);
  });

  it('keeps focus inside the dialog for none', () => {
    const { dialog, input } = build();
    resolveInitialFocus({ target: 'none', dialog, input });
    expect(document.activeElement).toBe(dialog);
    expect(dialog.getAttribute('tabindex')).toBe('-1');
  });

  it('selects the query when requested', () => {
    const { dialog, input } = build();
    resolveInitialFocus({ dialog, input, selectQuery: true });
    expect(input.selectionStart).toBe(0);
    expect(input.selectionEnd).toBe('theme'.length);
  });

  it('does not select the query by default', () => {
    const { dialog, input } = build();
    input.setSelectionRange(5, 5);
    resolveInitialFocus({ dialog, input });
    expect(input.selectionStart).toBe(input.selectionEnd);
  });
});
