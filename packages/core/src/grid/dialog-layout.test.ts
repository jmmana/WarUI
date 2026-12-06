import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createDialogLayout, fitContentWidth } from './dialog-layout.js';
import { GridConfigError } from './create-grid.js';

function setup(options: Parameters<typeof createDialogLayout>[2] = {}) {
  const dialog = document.createElement('div');
  const grid = document.createElement('div');
  dialog.append(grid);
  document.body.append(dialog);
  Object.defineProperty(grid, 'clientWidth', {
    value: 400,
    configurable: true,
  });
  Object.defineProperty(grid, 'clientHeight', {
    value: 200,
    configurable: true,
  });
  let created = 0;
  const disconnect = vi.fn();
  const layout = createDialogLayout(dialog, grid, {
    createObserver: () => {
      created++;
      return { observe: () => undefined, disconnect };
    },
    ...options,
  });
  return { dialog, grid, layout, disconnect, created: () => created };
}

describe('createDialogLayout', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('measures layout size after the transition, ignoring transforms', () => {
    const onLayoutReady = vi.fn();
    const s = setup({ onLayoutReady });
    s.dialog.style.transform = 'scale(0.5)';
    s.layout.open();
    expect(s.layout.isSettled()).toBe(false);
    expect(onLayoutReady).not.toHaveBeenCalled();
    vi.advanceTimersByTime(300);
    expect(onLayoutReady).toHaveBeenCalledTimes(1);
    expect(s.layout.getViewport()).toEqual({ width: 400, height: 200 });
  });

  it('settles early on animationend of the dialog and only once', () => {
    const onLayoutReady = vi.fn();
    const listener = vi.fn();
    const s = setup({ onLayoutReady });
    s.grid.addEventListener('layoutready', listener);
    s.layout.open();
    s.grid.dispatchEvent(new Event('animationend', { bubbles: true }));
    expect(onLayoutReady).not.toHaveBeenCalled();
    s.dialog.dispatchEvent(new Event('animationend'));
    vi.advanceTimersByTime(1000);
    expect(onLayoutReady).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('does not double-attach observers when reopened', () => {
    const s = setup();
    s.layout.open();
    s.layout.open();
    expect(s.layout.getObserverCount()).toBe(1);
    expect(s.created()).toBe(1);
    s.layout.close();
    expect(s.layout.getObserverCount()).toBe(0);
    expect(s.disconnect).toHaveBeenCalledTimes(1);
    s.layout.open();
    expect(s.created()).toBe(2);
    expect(s.layout.getObserverCount()).toBe(1);
    vi.advanceTimersByTime(300);
    expect(s.layout.isSettled()).toBe(true);
  });

  it('closes popups before the dialog on Escape', () => {
    const s = setup();
    const closeA = vi.fn();
    const closeB = vi.fn();
    s.layout.registerPopup(document.createElement('div'), closeA);
    s.layout.registerPopup(document.createElement('div'), closeB);
    const event = { preventDefault: vi.fn() };
    expect(s.layout.handleEscape(event)).toBe('popup');
    expect(closeB).toHaveBeenCalled();
    expect(s.layout.handleEscape(event)).toBe('popup');
    expect(closeA).toHaveBeenCalled();
    expect(event.preventDefault).toHaveBeenCalledTimes(2);
    expect(s.layout.handleEscape(event)).toBe('dialog');
    expect(event.preventDefault).toHaveBeenCalledTimes(2);
  });

  it('resolves the popup container', () => {
    const s = setup();
    expect(s.layout.getPopupContainer()).toBe(s.dialog);
    expect(setup({ popupContainer: 'body' }).layout.getPopupContainer()).toBe(
      document.body,
    );
    const custom = document.createElement('section');
    expect(setup({ popupContainer: custom }).layout.getPopupContainer()).toBe(
      custom,
    );
  });

  it('notifies viewport changes after settling and stops after dispose', () => {
    const onViewportChange = vi.fn();
    const s = setup({ onViewportChange });
    s.layout.open();
    vi.advanceTimersByTime(300);
    const calls = onViewportChange.mock.calls.length;
    Object.defineProperty(s.grid, 'clientWidth', {
      value: 500,
      configurable: true,
    });
    s.layout.refreshLayout();
    expect(onViewportChange.mock.calls.length).toBe(calls + 1);
    s.layout.dispose();
    expect(s.layout.isOpen()).toBe(false);
    expect(s.layout.getObserverCount()).toBe(0);
  });
});

describe('fitContentWidth', () => {
  it('uses the intrinsic width up to the viewport', () => {
    expect(fitContentWidth(500.2, 1000)).toBe(501);
    expect(fitContentWidth(1500, 1000)).toBe(1000);
    expect(() => fitContentWidth(NaN, 100)).toThrow(GridConfigError);
  });
});
