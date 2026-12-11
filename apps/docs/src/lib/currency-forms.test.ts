import { describe, expect, it } from 'vitest';
import { currencyFormRecipes } from './currency-forms.js';

describe('currency form recipes', () => {
  it('cover the popular libraries with nested names and touched state', () => {
    expect(Object.keys(currencyFormRecipes)).toEqual([
      'plain',
      'react-hook-form',
      'angular-forms',
      'vee-validate',
    ]);
    expect(currencyFormRecipes['react-hook-form']).toContain('order.total');
    expect(currencyFormRecipes['react-hook-form']).toContain('field.onBlur');
    expect(currencyFormRecipes['vee-validate']).toContain('meta.touched');
  });
});
