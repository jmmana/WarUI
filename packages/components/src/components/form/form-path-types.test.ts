import { describe, expect, it } from 'vitest';
import type { FieldPath, FieldPathValue } from './form-path-types.js';

interface Values {
  address: { city: string };
  items: { qty: number }[];
}

const setValue = <P extends FieldPath<Values>>(
  path: P,
  value: FieldPathValue<Values, P>,
) => [path, value];

describe('form path types', () => {
  it('FORM-A02-F24 rejects a typo and a wrong value type', () => {
    setValue('address.city', 'Cali');
    setValue('items[0].qty', 2);
    // @ts-expect-error the path has a typo
    setValue('adress.city', 'Cali');
    // @ts-expect-error a city is a string
    setValue('address.city', 42);
    expect(setValue('items', [])).toEqual(['items', []]);
  });
});
