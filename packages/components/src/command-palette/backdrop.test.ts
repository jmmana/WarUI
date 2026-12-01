import { describe, expect, it, vi } from 'vitest';
import {
  createBackdropGestures,
  resolveBackdrop,
} from './backdrop.js';

const supported = { supportsBackdropFilter: true, forcedColors: false };

describe('resolveBackdrop', () => {
  it('renders no overlay for none', () => {
    expect(resolveBackdrop({ backdrop: 'none' }, supported)).toEqual({
      render: false,
      variant: 'none',
      style: {},
    });
  });

  it('dims with the requested opacity', () => {
    const result = resolveBackdrop(
      { backdrop: 'dim', backdropOpacity: 0.5 },
      supported,
    );
    expect(result.render).toBe(true);
    expect(result.style.backgroundColor).toBe('rgb(0 0 0 / 0.5)');
    expect(result.style).not.toHaveProperty('backdropFilter');
  });

  it('defaults to dim and clamps opacity', () => {
    expect(resolveBackdrop({}, supported).variant).toBe('dim');
    expect(
      resolveBackdrop({ backdrop: 'dim', backdropOpacity: 4 }, supported).style
        .backgroundColor,
    ).toBe('rgb(0 0 0 / 1)');
    expect(
      resolveBackdrop({ backdrop: 'dim', backdropOpacity: Number.NaN }, supported)
        .style.backgroundColor,
    ).toBe('rgb(0 0 0 / 0.5)');
  });

  it('blurs with backdrop-filter when supported', () => {
    const result = resolveBackdrop(
      { backdrop: 'blur', backdropBlur: 12 },
      supported,
    );
    expect(result.variant).toBe('blur');
    expect(result.style.backdropFilter).toBe('blur(12px)');
  });

  it('falls back to dim when backdrop-filter is unsupported', () => {
    const result = resolveBackdrop(
      { backdrop: 'blur' },
      { supportsBackdropFilter: false, forcedColors: false },
    );
    expect(result.variant).toBe('dim');
    expect(result.style).not.toHaveProperty('backdropFilter');
  });

  it('uses the color token for the custom variant', () => {
    const result = resolveBackdrop(
      { backdrop: 'custom', backdropOpacity: 0.4 },
      supported,
    );
    expect(result.style.backgroundColor).toContain(
      '--war-command-palette-backdrop-color',
    );
  });

  it('uses a system color in forced-colors mode and stays visible', () => {
    const forced = { supportsBackdropFilter: true, forcedColors: true };
    const result = resolveBackdrop(
      { backdrop: 'blur', backdropOpacity: 0 },
      forced,
    );
    expect(result.render).toBe(true);
    expect(result.style.backgroundColor).toBe('CanvasText');
    expect(Number(result.style.opacity)).toBeGreaterThan(0);
    expect(result.style).not.toHaveProperty('backdropFilter');
    expect(resolveBackdrop({ backdrop: 'none' }, forced).render).toBe(false);
  });
});

describe('backdrop click gestures', () => {
  function setup(options: { close?: boolean; notify?: boolean } = {}) {
    const backdrop = {};
    const palette = {};
    const calls: string[] = [];
    const notify = vi.fn(() => {
      calls.push('notify');
      return options.notify ?? true;
    });
    const close = vi.fn(() => calls.push('close'));
    const gestures = createBackdropGestures(backdrop as EventTarget, {
      closeOnBackdropClick: () => options.close ?? true,
      notify,
      close,
    });
    const event = (target: object) => ({ target }) as unknown as MouseEvent;
    return { backdrop, palette, gestures, notify, close, calls, event };
  }

  it('notifies before closing', () => {
    const s = setup();
    s.gestures.pointerdown(s.event(s.backdrop));
    s.gestures.click(s.event(s.backdrop));
    expect(s.calls).toEqual(['notify', 'close']);
  });

  it('does not close when backdropClick is canceled', () => {
    const s = setup({ notify: false });
    s.gestures.pointerdown(s.event(s.backdrop));
    s.gestures.click(s.event(s.backdrop));
    expect(s.notify).toHaveBeenCalledTimes(1);
    expect(s.close).not.toHaveBeenCalled();
  });

  it('emits but does not close when closeOnBackdropClick is off', () => {
    const s = setup({ close: false });
    s.gestures.pointerdown(s.event(s.backdrop));
    s.gestures.click(s.event(s.backdrop));
    expect(s.notify).toHaveBeenCalledTimes(1);
    expect(s.close).not.toHaveBeenCalled();
  });

  it('ignores a drag that starts inside the palette', () => {
    const s = setup();
    s.gestures.pointerdown(s.event(s.palette));
    s.gestures.click(s.event(s.backdrop));
    expect(s.notify).not.toHaveBeenCalled();
    expect(s.close).not.toHaveBeenCalled();
  });

  it('ignores a click without a preceding backdrop press', () => {
    const s = setup();
    s.gestures.click(s.event(s.backdrop));
    expect(s.close).not.toHaveBeenCalled();
  });

  it('needs a fresh press for each click', () => {
    const s = setup();
    s.gestures.pointerdown(s.event(s.backdrop));
    s.gestures.click(s.event(s.backdrop));
    s.gestures.click(s.event(s.backdrop));
    expect(s.close).toHaveBeenCalledTimes(1);
  });
});