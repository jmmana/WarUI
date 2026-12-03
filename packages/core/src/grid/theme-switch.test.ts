import { expect, it, vi } from 'vitest';
import { GridConfigError } from './create-grid.js';
import {
  createThemeSwitch,
  gridThemePaletteCss,
  gridThemePalettes,
} from './theme-switch.js';

const tick = () => new Promise((resolve) => setTimeout(resolve));
const stage = () => {
  const outer = document.createElement('div');
  const host = document.createElement('div');
  outer.append(host);
  document.body.append(outer);
  return { outer, host };
};

it('switches once per change with previous and next and keeps row nodes', () => {
  const { outer, host } = stage();
  const row = document.createElement('div');
  host.append(row);
  const onThemeChange = vi.fn();
  const dom = vi.fn();
  host.addEventListener('themechange', dom);
  const s = createThemeSwitch(host, { onThemeChange });
  expect(s.getTheme()).toBe('light');
  s.setTheme('dark');
  s.setTheme('dark');
  expect(onThemeChange).toHaveBeenCalledTimes(1);
  expect(onThemeChange).toHaveBeenCalledWith({
    previous: 'light',
    next: 'dark',
  });
  expect(dom).toHaveBeenCalledTimes(1);
  expect(host.getAttribute('data-war-theme')).toBe('dark');
  expect(host.firstChild).toBe(row);
  s.dispose();
  outer.remove();
});

it('follows an ancestor attribute and lets the option win', async () => {
  const { outer, host } = stage();
  outer.setAttribute('data-war-theme', 'dark');
  const onThemeChange = vi.fn();
  const s = createThemeSwitch(host, { onThemeChange });
  expect(s.getTheme()).toBe('dark');
  expect(s.getSource()).toBe('ancestor');
  outer.setAttribute('data-war-theme', 'light');
  await tick();
  expect(s.getTheme()).toBe('light');
  expect(onThemeChange).toHaveBeenCalledTimes(1);
  s.setTheme('dark');
  expect(s.getSource()).toBe('option');
  outer.setAttribute('data-war-theme', 'light');
  await tick();
  expect(s.getTheme()).toBe('dark');
  s.setTheme(undefined);
  expect(s.getTheme()).toBe('light');
  s.dispose();
  outer.remove();
});

it('rejects invalid themes', () => {
  const { outer, host } = stage();
  expect(() => createThemeSwitch(host, { theme: 'x' as never })).toThrow(
    GridConfigError,
  );
  const s = createThemeSwitch(host);
  expect(() => s.setTheme('x' as never)).toThrow(GridConfigError);
  s.dispose();
  outer.remove();
});

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((o) => {
    const c = Number.parseInt(hex.slice(o, o + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return (
    0.2126 * (channels[0] ?? 0) +
    0.7152 * (channels[1] ?? 0) +
    0.0722 * (channels[2] ?? 0)
  );
}
const ratio = (a: string, b: string) => {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

it('keeps both palettes at WCAG AA contrast', () => {
  for (const name of ['light', 'dark'] as const) {
    const p = gridThemePalettes[name] as Record<string, string>;
    const get = (k: string) => p[k] as string;
    expect(
      ratio(get('color-on-surface'), get('color-surface')),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      ratio(get('color-on-primary'), get('color-primary')),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      ratio(get('color-border'), get('color-surface')),
    ).toBeGreaterThanOrEqual(3);
    expect(
      ratio(get('color-focus-ring'), get('color-surface')),
    ).toBeGreaterThanOrEqual(3);
  }
  expect(gridThemePaletteCss()).toContain('[data-war-theme="dark"]');
});
