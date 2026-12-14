import { describe, expect, it } from 'vitest';
import {
  defineGridTypedColumn,
  readGridTypedValue,
} from './generic-row-typings.js';

interface R {
  id: number;
  name: string;
}
describe('generic row typings', () => {
  it('reads by field and getter', () => {
    const a = defineGridTypedColumn<R, string>({ id: 'n', field: 'name' });
    const b = defineGridTypedColumn<R, number>({
      id: 'd',
      valueGetter: (r) => r.id * 2,
    });
    expect(readGridTypedValue(a, { id: 1, name: 'x' })).toBe('x');
    expect(readGridTypedValue(b, { id: 4, name: 'x' })).toBe(8);
  });
});
