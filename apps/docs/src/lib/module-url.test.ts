import { describe, expect, it } from 'vitest';
import { getModuleUrl } from './module-url.js';

describe('getModuleUrl', () => {
  it('points at the example module in the repository', () => {
    expect(getModuleUrl('../examples/grid/GRID-A01-F01.ts')).toBe(
      'https://github.com/jmmana/warui/blob/develop/apps/docs/src/examples/grid/GRID-A01-F01.ts',
    );
  });
});
