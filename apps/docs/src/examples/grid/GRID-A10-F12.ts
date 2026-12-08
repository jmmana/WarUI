import type { Example } from '../../lib/examples.js';
import { mountFilterDemo } from './_demo/filter-demo.js';

const source =
  "const text = { caseSensitive: false, accentSensitive: false };\nconst { filters, demo, redraw } = mountFilterDemo(target, { text });\ndemo.input('Product contains', { type: 'search', value: 'cafe' }, (value) => filters.setColumn('product', { field: 'product', type: 'text', op: 'contains', value }));\ndemo.toggle('Case sensitive', false, (on) => {\n  text.caseSensitive = on;\n  redraw();\n});\ndemo.toggle('Accent sensitive', false, (on) => {\n  text.accentSensitive = on;\n  redraw();\n});\nfilters.setColumn('product', { field: 'product', type: 'text', op: 'contains', value: 'cafe' });";

export default {
  featureId: 'GRID-A10-F12',
  title: 'Locale-aware text comparison, case and diacritics',
  description:
    'Defines how text filters compare strings: case sensitivity, diacritic sensitivity, Unicode normalization and locale collation. Users configure each rule explicitly instead of relying on hidden defaults. Clear semantics prevent subtle misses with international data.',
  expectedBehavior: '"cafe" finds Café unless accent sensitive is on.',
  status: 'experimental',
  controls: [],
  api: [
    { kind: 'Option', name: 'text.caseSensitive', description: 'Match case.' },
    {
      kind: 'Option',
      name: 'text.accentSensitive',
      description: 'Distinguish accents.',
    },
    {
      kind: 'Option',
      name: 'text.locale',
      description: 'Case folding locale.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const text = { caseSensitive: false, accentSensitive: false };
    const { filters, demo, redraw } = mountFilterDemo(target, { text });
    demo.input('Product contains', { type: 'search', value: 'cafe' }, (value) =>
      filters.setColumn('product', {
        field: 'product',
        type: 'text',
        op: 'contains',
        value,
      }),
    );
    demo.toggle('Case sensitive', false, (on) => {
      text.caseSensitive = on;
      redraw();
    });
    demo.toggle('Accent sensitive', false, (on) => {
      text.accentSensitive = on;
      redraw();
    });
    filters.setColumn('product', {
      field: 'product',
      type: 'text',
      op: 'contains',
      value: 'cafe',
    });
  },
} satisfies Example;
