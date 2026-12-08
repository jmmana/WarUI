import { expect, test } from 'vitest';
import { createSidebarTheme } from './sidebar-theme.js';

const hex = (n: number): string => `#${n.toString(16).padStart(6, '0')}`;

test('creates readable tokens for light and dark brand values', () => {
  const dark = createSidebarTheme({
    brand: hex(0x1d4ed8),
    surface: hex(0x111111),
  });
  expect(dark.tokens['--war-sidebar-foreground']).toBe(hex(0xffffff));
  expect(dark.tokens['--war-sidebar-active-foreground']).toBe(hex(0xffffff));
  expect(dark.contrast.passes).toBe(true);

  const light = createSidebarTheme({ brand: hex(0xfde047), radius: 4 });
  expect(light.tokens['--war-sidebar-active-foreground']).toBe(hex(0x000000));
  expect(light.css).toContain('--war-sidebar-item-radius: 4px;');
});
