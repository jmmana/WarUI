import { describe, expect, it } from 'vitest';
import type {
  WarFormFieldPath,
  WarFormFieldPathValue,
} from './form-path-types.js';
import type { WarForm } from './war-form.js';

interface Values {
  address: { city: string };
  items: { qty: number }[];
}

const setValue = <P extends WarFormFieldPath<Values>>(
  path: P,
  value: WarFormFieldPathValue<Values, P>,
) => [path, value];

describe('form path types', () => {
  it('FORM-A02-F24 rejects a typo and a wrong value type', () => {
    setValue('address.city', 'Cali');
    setValue('items[0].qty', 2);
    // @ts-expect-error the path has a typo
    setValue('adress.city', 'Cali');
    // @ts-expect-error a city is a string
    setValue('address.city', 42);
    const form = {} as WarForm<Values>;
    const check = () => {
      form.register('address.city');
      form.watch(['items.*.qty', 'address'], () => {});
      // @ts-expect-error the path has a typo
      form.register('adress.city');
      // @ts-expect-error the path has a typo
      form.watch('adress', () => {});
    };
    expect(check).toBeTypeOf('function');
    expect(setValue('items', [])).toEqual(['items', []]);
  });
});
