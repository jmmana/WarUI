// @vitest-environment node
import { expect, test } from 'vitest';
import {
  mergeWarGridOptions,
  provideWarGrid,
  WAR_GRID_OPTIONS,
} from './war-grid-options.js';

test('component inputs win over provider defaults', () => {
  expect(
    mergeWarGridOptions(
      { theme: 'dark', rowHeight: 30, selectionMode: 'single' },
      { theme: 'light' },
    ),
  ).toEqual({ theme: 'light', rowHeight: 30, selectionMode: 'single' });
});

test('undefined inputs fall back to defaults and no defaults is fine', () => {
  expect(mergeWarGridOptions({ theme: 'dark' }, { theme: undefined })).toEqual({
    theme: 'dark',
  });
  expect(mergeWarGridOptions(null, {})).toEqual({});
  expect(mergeWarGridOptions(undefined, { rowHeight: 20 })).toEqual({
    rowHeight: 20,
  });
});

test('config merges shallowly with inputs on top', () => {
  expect(
    mergeWarGridOptions({ config: { a: 1, b: 1 } }, { config: { b: 2, c: 3 } })
      .config,
  ).toEqual({ a: 1, b: 2, c: 3 });
});

test('child providers override parent providers', () => {
  const parent = provideWarGrid({ theme: 'dark' });
  const child = provideWarGrid({ theme: 'light' });
  expect(parent).toMatchObject({ provide: WAR_GRID_OPTIONS });
  expect(child).toMatchObject({
    provide: WAR_GRID_OPTIONS,
    useValue: { theme: 'light' },
  });
});
