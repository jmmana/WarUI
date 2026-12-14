import { describe, expect, it } from 'vitest';
import { createHeaderMenuState } from './header-menu-a11y.js';

describe('header menu a11y', () => {
  it('exposes haspopup and expanded on the invoking button', () => {
    const m = createHeaderMenuState();
    expect(m.buttonAttributes('age')['aria-expanded']).toBe('false');
    expect(m.open('age', 'menu', 3)).toEqual({ focus: 'first-item' });
    expect(m.buttonAttributes('age')).toEqual({
      'aria-haspopup': 'menu',
      'aria-expanded': 'true',
    });
    expect(m.buttonAttributes('name')['aria-expanded']).toBe('false');
    expect(m.popupAttributes()).toEqual({ role: 'menu' });
  });
  it('moves through items, closes on Escape and returns focus', () => {
    const m = createHeaderMenuState();
    m.open('age', 'menu', 3);
    expect(m.keydown('ArrowUp')).toEqual({ handled: true, focusItem: 2 });
    expect(m.keydown('Home').focusItem).toBe(0);
    expect(m.keydown('Escape')).toEqual({
      handled: true,
      closed: { returnFocusTo: 'age' },
    });
    expect(m.isOpen()).toBe(false);
    expect(m.keydown('Escape').handled).toBe(false);
  });
  it('traps Tab in a dialog', () => {
    const m = createHeaderMenuState();
    expect(m.open('city', 'dialog')).toEqual({ focus: 'dialog' });
    expect(m.popupAttributes()).toEqual({
      role: 'dialog',
      'aria-modal': 'true',
    });
    expect(m.trapTab(2, 3, false)).toBe(0);
    expect(m.trapTab(0, 3, true)).toBe(2);
    expect(m.close()).toEqual({ returnFocusTo: 'city' });
  });
});
