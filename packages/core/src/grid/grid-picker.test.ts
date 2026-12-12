import { expect, it } from 'vitest';
import { createGridPicker } from './grid-picker.js';

const data = [
  { id: 'es', name: 'Spain', code: 'ESP' },
  { id: 'mx', name: 'Mexico', code: 'MEX' },
  { id: 'fr', name: 'France', code: 'FRA' },
];
const columns = [{ id: 'name' }, { id: 'code' }];
it('filters across columns and stores the value field, showing the display field', async () => {
  const p = createGridPicker({
    pickerColumns: columns,
    pickerData: data,
    valueField: 'id',
    displayField: 'name',
  });
  expect((await p.filter('mex')).map((r) => r.id)).toEqual(['mx']);
  expect((await p.filter('fra')).map((r) => r.id)).toEqual(['fr']);
  p.pick(0);
  expect(p.value()).toEqual(['fr']);
  expect(p.display('fr')).toBe('France');
  expect(p.display('gone')).toBe('gone');
});
it('sends filter text to a remote source and supports multiple selection', async () => {
  const seen: string[] = [];
  const p = createGridPicker({
    pickerColumns: columns,
    pickerData: (t) => {
      seen.push(t);
      return Promise.resolve(data);
    },
    valueField: 'id',
    displayField: 'name',
    multiple: true,
  });
  await p.filter('x');
  p.pick(0);
  p.pick(1);
  p.pick(0);
  expect(seen).toEqual(['x']);
  expect(p.value()).toEqual(['mx']);
});
it('works with the keyboard alone', async () => {
  const p = createGridPicker({
    pickerColumns: columns,
    pickerData: data,
    valueField: 'id',
    displayField: 'name',
    pickerPageSize: 2,
  });
  await p.filter('');
  expect(p.move('ArrowDown')).toBe(1);
  expect(p.move('End')).toBe(2);
  expect(p.press('Enter')).toEqual({ picked: ['fr'], closed: true });
  expect(p.press('Escape')).toEqual({ closed: true });
  expect(p.page(1)).toHaveLength(1);
});
