import { afterEach, expect, test, vi } from 'vitest';
import { syncDecorative } from './decorative.js';
import { devWarn, isDevMode, setDevMode } from './dev-warn.js';
import { forcedColors, printHidden, reducedMotion } from './styles.js';

afterEach(() => {
  setDevMode(false);
  vi.restoreAllMocks();
});

test('devWarn is silent by default and prefixes the tag when enabled', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  devWarn('war-avatar', 'missing alt');
  expect(warn).not.toHaveBeenCalled();
  setDevMode(true);
  expect(isDevMode()).toBe(true);
  devWarn('war-avatar', 'missing alt');
  expect(warn).toHaveBeenCalledWith('[war-avatar] missing alt');
});

test('devWarn honours the per-call override in both directions', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  devWarn('war-badge', 'icon only', true);
  expect(warn).toHaveBeenCalledTimes(1);
  setDevMode(true);
  devWarn('war-badge', 'icon only', false);
  expect(warn).toHaveBeenCalledTimes(1);
});

test('decorative hosts are hidden from assistive technology', () => {
  const host = document.createElement('div');
  host.setAttribute('aria-label', 'stale');
  syncDecorative(host, true, { role: 'separator', label: 'Section' });
  expect(host.getAttribute('role')).toBe('none');
  expect(host.getAttribute('aria-hidden')).toBe('true');
  expect(host.hasAttribute('aria-label')).toBe(false);
});

test('semantic hosts expose their role and name', () => {
  const host = document.createElement('div');
  syncDecorative(host, true, { role: 'img' });
  syncDecorative(host, false, { role: 'img', label: '  Ada Lovelace ' });
  expect(host.getAttribute('role')).toBe('img');
  expect(host.hasAttribute('aria-hidden')).toBe(false);
  expect(host.getAttribute('aria-label')).toBe('Ada Lovelace');
  syncDecorative(host, false, { role: 'status', label: '' });
  expect(host.getAttribute('role')).toBe('status');
  expect(host.hasAttribute('aria-label')).toBe(false);
});

test('reducedMotion disables animations and transitions', () => {
  expect(reducedMotion.cssText).toContain('prefers-reduced-motion: reduce');
  expect(reducedMotion.cssText).toContain('animation: none');
  expect(reducedMotion.cssText).toContain('transition: none');
});

test('forcedColors uses system colours only', () => {
  const css = forcedColors.cssText;
  expect(css).toContain('forced-colors: active');
  expect(css).toMatch(/CanvasText/);
  expect(css).toMatch(/GrayText/);
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgb|hsl|var\(--war/i);
});

test('printHidden hides the host on print', () => {
  expect(printHidden.cssText).toContain('@media print');
  expect(printHidden.cssText).toContain('display: none');
});
