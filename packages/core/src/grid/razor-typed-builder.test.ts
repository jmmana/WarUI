import { describe, expect, it } from 'vitest';
import { GridRazorBuilder, gridRazorFieldPath } from './razor-typed-builder.js';

interface Order {
  id: number;
  customer: { name: string };
}
describe('razor typed builder', () => {
  it('resolves nested property paths from lambdas', () => {
    expect(gridRazorFieldPath<Order>((o) => o.customer.name)).toBe(
      'customer.name',
    );
  });
  it('builds options and markup from typed columns', () => {
    const b = new GridRazorBuilder<Order>('orders')
      .column((o) => o.id, 'Id', 80)
      .column((o) => o.customer.name, 'Customer')
      .dataSource('/api/orders');
    expect(b.options().columns).toEqual([
      { field: 'id', header: 'Id', width: 80 },
      { field: 'customer.name', header: 'Customer' },
    ]);
    expect(b.render()).toContain('id="orders"');
    expect(b.render()).toContain('/api/orders');
  });
  it('rejects selectors that read no property', () => {
    expect(() =>
      new GridRazorBuilder<Order>('x').column(() => 1, 'Bad'),
    ).toThrow();
  });
});
