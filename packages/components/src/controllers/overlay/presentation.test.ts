import { afterEach, expect, test, vi } from 'vitest';
import {
  applySheetPresentation,
  createSheetCloseButton,
  drawerAttributes,
  drawerBehavior,
  drawerStyle,
  modalPositionStyle,
  resolveDrawerSide,
  sheetItemStyle,
  sheetStyle,
} from './presentation.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.style.removeProperty('overflow');
});

test('drawerSide sets the attached edge and the slide-in direction', () => {
  const right = drawerStyle({ side: 'right', open: false });
  expect(right).toMatchObject({
    right: '0',
    left: 'auto',
    transform: 'translateX(100%)',
  });
  expect(drawerStyle({ side: 'top', open: false })).toMatchObject({
    top: '0',
    bottom: 'auto',
    transform: 'translateY(-100%)',
  });
  expect(drawerStyle({ side: 'left', open: true }).transform).toBe('none');
});

test('drawerSize is the width for left/right and the height for top/bottom', () => {
  const side = drawerStyle({ side: 'left', size: '420px', open: true });
  expect(side.width).toBe('min(420px, 100vw)');
  expect(side.height).toBe('100%');
  const bottom = drawerStyle({ side: 'bottom', size: '50vh', open: true });
  expect(bottom.height).toBe('min(50vh, 100vh)');
  expect(bottom.width).toBe('100%');
});

test('an oversized drawerSize is clamped to the viewport', () => {
  expect(
    drawerStyle({ side: 'right', size: '5000px', open: true }).width,
  ).toBe('min(5000px, 100vw)');
  expect(drawerStyle({ side: 'top', size: '9999px', open: true }).height).toBe(
    'min(9999px, 100vh)',
  );
  expect(drawerStyle({ side: 'right', size: ' ', open: true }).width).toBe(
    'min(420px, 100vw)',
  );
});

test('start and end mirror in right-to-left documents', () => {
  expect(resolveDrawerSide('start', 'ltr')).toBe('left');
  expect(resolveDrawerSide('start', 'rtl')).toBe('right');
  expect(resolveDrawerSide('end', 'ltr')).toBe('right');
  expect(resolveDrawerSide('end', 'rtl')).toBe('left');
  expect(resolveDrawerSide('top', 'rtl')).toBe('top');
});

test('a non-modal drawer has no focus trap, backdrop or inert background', () => {
  expect(drawerBehavior({ modal: false })).toEqual({
    trapFocus: false,
    showBackdrop: false,
    inertBackground: false,
  });
  expect(drawerBehavior({ modal: true })).toEqual({
    trapFocus: true,
    showBackdrop: true,
    inertBackground: true,
  });
  expect(drawerBehavior({ modal: true, backdrop: false }).showBackdrop).toBe(
    false,
  );
  expect(drawerAttributes(false)).toEqual({
    role: 'dialog',
    'aria-modal': 'false',
  });
  expect(drawerAttributes(true)['aria-modal']).toBe('true');
});

test('the sheet fills its container and uses safe-area insets only when enabled', () => {
  const on = sheetStyle({ safeAreaInsets: true });
  expect(on).toMatchObject({ width: '100%', height: '100%', top: '0' });
  expect(on['padding-top']).toContain('env(safe-area-inset-top');
  expect(on['padding-bottom']).toContain('env(safe-area-inset-bottom');
  expect(sheetStyle({ safeAreaInsets: false })['padding-top']).toBe('0');
});

test('sheet touch targets are at least 44x44 CSS px', () => {
  expect(sheetItemStyle()).toEqual({
    'min-height': '44px',
    'min-width': '44px',
  });
});

test("the close button's accessible name comes from closeButtonLabel", () => {
  const onClick = vi.fn();
  const button = createSheetCloseButton(document, 'Dismiss search', onClick);
  expect(button.getAttribute('aria-label')).toBe('Dismiss search');
  button.click();
  expect(onClick).toHaveBeenCalledOnce();
  expect(
    createSheetCloseButton(document, '  ', vi.fn()).getAttribute('aria-label'),
  ).toBe('Close');
});

test('the sheet locks body scroll while open and restores it afterwards', () => {
  const style = document.documentElement.style;
  style.setProperty('overflow', 'scroll');
  const panel = document.createElement('div');
  document.body.append(panel);
  const dispose = applySheetPresentation(panel, { onClose: vi.fn() });
  expect(style.getPropertyValue('overflow')).toBe('hidden');
  expect(panel.getAttribute('role')).toBe('dialog');
  expect(panel.getAttribute('aria-modal')).toBe('true');
  dispose();
  dispose();
  expect(style.getPropertyValue('overflow')).toBe('scroll');
  expect(panel.hasAttribute('role')).toBe(false);
});

test('Escape closes the sheet even without a close button', () => {
  const panel = document.createElement('div');
  document.body.append(panel);
  const onClose = vi.fn();
  const dispose = applySheetPresentation(panel, {
    showCloseButton: false,
    onClose,
  });
  expect(panel.querySelector('button')).toBeNull();
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  expect(onClose).toHaveBeenCalledOnce();
  dispose();
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  expect(onClose).toHaveBeenCalledOnce();
});

test('the sheet close button is labelled and removed on dispose', () => {
  const panel = document.createElement('div');
  document.body.append(panel);
  const onClose = vi.fn();
  const dispose = applySheetPresentation(panel, {
    closeButtonLabel: 'Close search',
    onClose,
  });
  const button = panel.querySelector('button');
  expect(button?.getAttribute('aria-label')).toBe('Close search');
  button?.click();
  expect(onClose).toHaveBeenCalledOnce();
  dispose();
  expect(panel.querySelector('button')).toBeNull();
});

test("position='top' pins the top edge regardless of the result count", () => {
  const options = { position: 'top', topOffset: '12vh', viewportHeight: 800 } as const;
  const style = modalPositionStyle(options);
  expect(style.top).toBe('clamp(8px, 12vh, calc(100dvh - 64px))');
  expect(style.transform).toBe('translateX(-50%)');
  expect(style.transform).not.toContain('translateY');
  expect(modalPositionStyle(options).top).toBe(style.top);
});

test('topOffset accepts any CSS length and is clamped to keep the input visible', () => {
  expect(
    modalPositionStyle({ topOffset: '3rem', viewportHeight: 800 }).top,
  ).toContain('3rem');
  expect(
    modalPositionStyle({ topOffset: '9999px', viewportHeight: 800 }).top,
  ).toBe('clamp(8px, 9999px, calc(100dvh - 64px))');
  expect(
    modalPositionStyle({ viewportHeight: 800 })['max-height'],
  ).toContain('calc(100dvh - clamp(');
});

test("position='center' stays vertically centered", () => {
  const style = modalPositionStyle({ position: 'center', viewportHeight: 800 });
  expect(style.top).toBe('50%');
  expect(style.transform).toBe('translateY(-50%) translateX(-50%)');
});

test('align shifts the dialog horizontally', () => {
  const start = modalPositionStyle({ align: 'start', viewportHeight: 800 });
  expect(start['inset-inline-start']).toBe('8px');
  expect(start.left).toBe('');
  expect(start.transform).toBe('');
  const end = modalPositionStyle({ align: 'end', viewportHeight: 800 });
  expect(end['inset-inline-end']).toBe('8px');
  expect(end['inset-inline-start']).toBe('');
});

test('short viewports fall back to top alignment with an 8px margin', () => {
  const style = modalPositionStyle({
    position: 'center',
    topOffset: '30vh',
    viewportHeight: 399,
  });
  expect(style.top).toBe('8px');
  expect(style.transform).toBe('translateX(-50%)');
  expect(
    modalPositionStyle({ position: 'center', viewportHeight: 400 }).top,
  ).toBe('50%');
});