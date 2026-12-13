import { describe, expect, it } from 'vitest';
import {
  GridJavaView,
  type GridDataProvider,
} from './java-provider-adapter.js';

const data = Array.from({ length: 25 }, (_, i) => ({ id: `r${i}`, qty: i }));
const provider: GridDataProvider<(typeof data)[number]> = {
  fetch: (o, l) => ({ records: data.slice(o, o + l), total: data.length }),
  validate: (_r, c, v) =>
    c === 'qty' && Number(v) < 0 ? 'qty must be positive' : undefined,
};
describe('java provider adapter', () => {
  it('paging returns the records chosen by the provider', () => {
    const v = new GridJavaView(provider, 10);
    expect(v.page(2).map((r) => r.id)).toEqual([
      'r20',
      'r21',
      'r22',
      'r23',
      'r24',
    ]);
  });
  it('a valid edit reaches the listener once', () => {
    const v = new GridJavaView(provider);
    const seen: unknown[] = [];
    v.addEditListener((e) => seen.push(e));
    expect(v.edit(data[1]!, 'qty', 5, 1)).toBe(5);
    expect(seen).toEqual([{ key: 'r1', column: 'qty', value: 5 }]);
  });
  it('a rejected edit restores the value and exposes the error', () => {
    const v = new GridJavaView(provider);
    const seen: unknown[] = [];
    v.addEditListener((e) => seen.push(e));
    expect(v.edit(data[1]!, 'qty', -1, 1)).toBe(1);
    expect(v.errors['r1:qty']).toBe('qty must be positive');
    expect(seen).toHaveLength(0);
  });
});
