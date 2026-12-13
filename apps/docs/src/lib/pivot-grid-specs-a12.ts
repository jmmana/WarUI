import { pivotSales } from './pivot-grid-kit.js';
import type { PivotSpec } from './pivot-grid-specs.js';

/* eslint-disable @typescript-eslint/no-explicit-any */
void pivotSales;

export const pivotSpecsA12: Record<string, PivotSpec> = {
  'PIVO-A12-F01': [
    'Externalized UI Strings with Default Locale Pack',
    'Every UI string comes from a locale pack keyed by localeKeys. getLocalizedText(key, params) returns the active string; unknown keys return the key and are listed by getMissingKeys().',
    {
      props: { rows: ['region'], columns: ['category'], values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }], locale: 'en' },
      actions: { 'Grand total': (el: any) => { (window as any).__t = el.getLocalizedText('grandTotal'); }, 'Unknown key': (el: any) => { (window as any).__t = el.getLocalizedText('nope'); } },
      
      state: (el: any) => String((window as any).__t ?? '') + ' | ' + JSON.stringify(el.getMissingKeys()),
    },
  ],
};
