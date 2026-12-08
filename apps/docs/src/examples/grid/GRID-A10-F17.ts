import { renderHighlighted } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo } from './_demo/filter-demo.js';

const source =
  "let query = '';\nconst { filters, demo } = mountFilterDemo(target, {}, {\n  renderCell: (host, _row, columnId, value) => {\n    if (columnId !== 'product' && columnId !== 'category') return false;\n    renderHighlighted(host, String(value ?? ''), query);\n    return true;\n  },\n});\ndemo.input('Search', { type: 'search' }, (text) => {\n  query = text;\n  filters.setQuick(text);\n});";

export default {
  featureId: 'GRID-A10-F17',
  title: 'Search match highlighting',
  description:
    "Highlights the matched substrings of the quick search or a text filter inside the visible cells, with an optional 'next/previous match' navigator. Highlighting explains why each row matched.",
  expectedBehavior:
    'Matches of the search are highlighted in the visible cells.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'renderHighlighted',
      description: 'Wraps matches in mark elements without parsing HTML.',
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
    let query = '';
    const { filters, demo } = mountFilterDemo(
      target,
      {},
      {
        renderCell: (host, _row, columnId, value) => {
          if (columnId !== 'product' && columnId !== 'category') return false;
          renderHighlighted(host, String(value ?? ''), query);
          return true;
        },
      },
    );
    demo.input('Search', { type: 'search' }, (text) => {
      query = text;
      filters.setQuick(text);
    });
  },
} satisfies Example;
