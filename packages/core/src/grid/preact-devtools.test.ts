import { beforeEach, describe, expect, it } from 'vitest';
import { GridDevtoolsBridge, usePreactGrid } from './preact-devtools.js';

const rows = [
  { id: '1', name: 'b' },
  { id: '2', name: 'a' },
];
beforeEach(() => {
  GridDevtoolsBridge.active = 0;
});
describe('preact devtools', () => {
  it('sorting updates rows and the inspector', () => {
    const b = new GridDevtoolsBridge();
    b.enableGridDevtools();
    let seen: GridDevtoolsBridge['snapshot'] | undefined;
    b.inspect((s) => (seen = s));
    expect(usePreactGrid(rows, b).sort('asc')).toEqual(['2', '1']);
    expect(seen?.sort).toEqual({ column: 'name', dir: 'asc' });
  });
  it('disabling removes the subscription but sorting continues', () => {
    const b = new GridDevtoolsBridge();
    b.enableGridDevtools();
    b.inspect(() => undefined);
    b.enableGridDevtools(false);
    expect(GridDevtoolsBridge.active).toBe(0);
    expect(usePreactGrid(rows, b).sort('desc')).toEqual(['1', '2']);
  });
  it('repeated mounts return to zero', () => {
    const b = new GridDevtoolsBridge();
    b.enableGridDevtools();
    for (let i = 0; i < 5; i++) b.inspect(() => undefined)();
    expect(GridDevtoolsBridge.active).toBe(0);
  });
});
