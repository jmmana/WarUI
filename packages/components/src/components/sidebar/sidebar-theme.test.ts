import { expect, test } from 'vitest';
import { createSidebarTheme } from './sidebar-theme.js';

test('creates readable tokens for light and dark brand values', () => {
  const dark = createSidebarTheme({ brand: '#1d4ed8', surface: '#111111' });
  expect(dark.tokens['--war-sidebar-foreground']).toBe('#ffffff');
  expect(dark.tokens['--war-sidebar-active-foreground']).toBe('#ffffff');
  expect(dark.contrast.passes).toBe(true);

  const light = createSidebarTheme({ brand: '#fde047', radius: 4 });
  expect(light.tokens['--war-sidebar-active-foreground']).toBe('#000000');
  expect(light.css).toContain('--war-sidebar-item-radius: 4px;');
});
