import { describe, expect, it } from 'vitest';
import { warCurrencyTestUtils } from '@warlockcode/warui/testing';
import {
  currencyTestHelpers,
  currencyTestRecipes,
} from './currency-testing.js';

describe('currency test recipes', () => {
  it('cover every framework and need no internal selectors', () => {
    expect(Object.keys(currencyTestRecipes).sort()).toEqual([
      'angular',
      'blazor',
      'plain',
      'playwright',
      'react',
      'vue',
    ]);
    for (const recipe of Object.values(currencyTestRecipes))
      expect(recipe).not.toMatch(
        /shadowRoot|::part|\[part|querySelector\('input/,
      );
  });

  it('only name helpers that exist', () => {
    for (const name of currencyTestHelpers)
      expect(typeof warCurrencyTestUtils[name]).toBe('function');
    for (const recipe of Object.values(currencyTestRecipes))
      for (const used of recipe.matchAll(/utils\.(\w+)\(/g))
        expect(currencyTestHelpers).toContain(used[1]);
  });
});
