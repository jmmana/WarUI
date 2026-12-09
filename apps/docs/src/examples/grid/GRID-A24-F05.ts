import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a24-f05.js';
import code from './_element/a24-f05.ts?raw';

export default {
  featureId: 'GRID-A24-F05',
  title: 'Locale-aware number formatting',
  description:
    'Numbers, money and dates follow the grid language, and right-to-left languages mirror the grid.',
  expectedBehavior:
    'Choosing de-DE changes separators and date order. Choosing ar-EG also mirrors the columns.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'locale',
      description: 'Language of the built-in texts and of column formats.',
    },
    {
      kind: 'Property',
      name: 'columns[].format',
      description: 'number, currency (currency, currencyField) or date.',
    },
    {
      kind: 'Attribute',
      name: 'dir',
      description: 'rtl mirrors columns, pinning and arrow keys.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
