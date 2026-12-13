import { describe, expect, it } from 'vitest';
import {
  gridFieldName,
  gridRenderVisibleTemplates,
  gridTypedColumn,
} from './blazor-typed-templates.js';

interface Person {
  name: string;
  age: number;
}
describe('typed templates', () => {
  it('resolves property names from selectors', () =>
    expect(gridFieldName<Person>((p) => p.name)).toBe('name'));
  it('renders only visible rows with typed context', () => {
    const rows: Person[] = Array.from({ length: 1000 }, (_, i) => ({
      name: `p${i}`,
      age: i,
    }));
    let calls = 0;
    const cols = [
      gridTypedColumn<Person>(
        (p) => p.name,
        (c) => {
          calls += 1;
          return c.item.name.toUpperCase();
        },
      ),
      gridTypedColumn<Person>((p) => p.age),
    ];
    const out = gridRenderVisibleTemplates(rows, cols, 10, 12);
    expect(out).toEqual([
      ['P10', '10'],
      ['P11', '11'],
      ['P12', '12'],
    ]);
    expect(calls).toBe(3);
  });
});
