import type { Example } from '../../lib/examples.js';
import { mountFilterDemo } from './_demo/filter-demo.js';

const source =
  "let threshold: number | undefined = 0.7;\nconst { filters, demo, redraw } = mountFilterDemo(target, { fuzzyThreshold: () => threshold, quickFields: ['product'] });\nconst box = demo.input('Search', { type: 'search', value: 'moniotr' }, (text) => filters.setQuick(text));\ndemo.toggle('Fuzzy', true, (on) => {\n  threshold = on ? 0.7 : undefined;\n  redraw();\n});\nfilters.setQuick(box.value);";

export default {
  featureId: 'GRID-A10-F18',
  title: 'Fuzzy search',
  description:
    'Optional fuzzy matching for quick search tolerates typos and transpositions, governed by a threshold. Rows can optionally be ranked by match score. This helps users find records when they do not know the exact spelling.',
  expectedBehavior: '"moniotr" still finds Monitor with fuzzy search on.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'fuzzyThreshold',
      description: 'Minimum score for quick search.',
    },
    {
      kind: 'Method',
      name: 'fuzzyScore',
      description: '1 exact, lower with typos.',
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
    let threshold: number | undefined = 0.7;
    const { filters, demo, redraw } = mountFilterDemo(target, {
      fuzzyThreshold: () => threshold,
      quickFields: ['product'],
    });
    const box = demo.input(
      'Search',
      { type: 'search', value: 'moniotr' },
      (text) => filters.setQuick(text),
    );
    demo.toggle('Fuzzy', true, (on) => {
      threshold = on ? 0.7 : undefined;
      redraw();
    });
    filters.setQuick(box.value);
  },
} satisfies Example;
