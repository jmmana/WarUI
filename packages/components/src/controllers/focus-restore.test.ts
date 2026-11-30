import { afterEach, describe, expect, it } from 'vitest';
import { FocusRestoreController } from './focus-restore.js';
import { type ControllerHost } from './focus-utils.js';

function makeHost(): ControllerHost {
  const host = document.createElement('div') as unknown as ControllerHost;
  Object.assign(host, {
    addController: () => undefined,
    removeController: () => undefined,
    requestUpdate: () => undefined,
    updateComplete: Promise.resolve(true),
  });
  document.body.append(host);
  return host;
}

function field(): HTMLInputElement {
  const input = document.createElement('input');
  document.body.append(input);
  return input;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('FocusRestoreController', () => {
  it('restores focus to the captured element', () => {
    const restore = new FocusRestoreController(makeHost());
    const origin = field();
    const other = field();
    origin.focus();
    restore.capture();
    other.focus();
    restore.restore();
    expect(document.activeElement).toBe(origin);
  });

  it('uses the fallback when the origin was removed', () => {
    const restore = new FocusRestoreController(makeHost());
    const origin = field();
    const fallback = field();
    origin.focus();
    restore.capture();
    origin.remove();
    restore.restore(fallback);
    expect(document.activeElement).toBe(fallback);
  });

  it('uses the fallback when the origin is hidden or disabled', () => {
    const restore = new FocusRestoreController(makeHost());
    const origin = field();
    const fallback = field();
    origin.focus();
    restore.capture();
    origin.disabled = true;
    restore.restore(fallback);
    expect(document.activeElement).toBe(fallback);

    const hiddenOrigin = field();
    hiddenOrigin.focus();
    restore.capture();
    hiddenOrigin.hidden = true;
    fallback.blur();
    restore.restore(fallback);
    expect(document.activeElement).toBe(fallback);
  });

  it('leaves focus on the body without an origin or fallback', () => {
    const restore = new FocusRestoreController(makeHost());
    const origin = field();
    origin.focus();
    restore.capture();
    origin.remove();
    restore.restore();
    expect(document.activeElement).toBe(document.body);
  });

  it('treats the body as having no origin', () => {
    const restore = new FocusRestoreController(makeHost());
    const fallback = field();
    restore.capture();
    restore.restore(fallback);
    expect(document.activeElement).toBe(fallback);
  });

  it('skips restoration when restoreFocus is false', () => {
    const restore = new FocusRestoreController(makeHost());
    const origin = field();
    const moved = field();
    origin.focus();
    restore.capture();
    moved.focus();
    restore.restore(undefined, { restoreFocus: false });
    expect(document.activeElement).toBe(moved);
  });

  it('forgets the capture after one restore', () => {
    const restore = new FocusRestoreController(makeHost());
    const origin = field();
    const other = field();
    origin.focus();
    restore.capture();
    restore.restore();
    other.focus();
    restore.restore();
    expect(document.activeElement).toBe(other);
  });

  it('preserves the caret selection of the origin input', () => {
    const restore = new FocusRestoreController(makeHost());
    const origin = field();
    const other = field();
    origin.value = 'hello world';
    origin.focus();
    origin.setSelectionRange(2, 5);
    restore.capture();
    other.focus();
    origin.setSelectionRange(0, 0);
    restore.restore();
    expect(origin.selectionStart).toBe(2);
    expect(origin.selectionEnd).toBe(5);
  });
});
