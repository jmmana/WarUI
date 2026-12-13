import { expect, it } from 'vitest';
import { warAppBarBundle, warAppBarModuleBytes } from './app-bar-bundle.js';

it('APPB-A10-F10 always keeps the base module and removes unchecked optional ones', () => {
  const base = warAppBarBundle([]);
  expect(base.modules).toEqual(['base-app-bar']);
  expect(base.bytes).toBe(warAppBarModuleBytes['base-app-bar']);
  const full = warAppBarBundle(['mega-menu', 'mega-menu', 'scroll-spy']);
  expect(full.modules).toEqual(['base-app-bar', 'mega-menu', 'scroll-spy']);
  expect(full.bytes).toBe(
    base.bytes +
      warAppBarModuleBytes['mega-menu'] +
      warAppBarModuleBytes['scroll-spy'],
  );
  expect(full.imports).toHaveLength(3);
});
