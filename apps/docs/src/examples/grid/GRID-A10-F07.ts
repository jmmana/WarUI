import { debounceFilter } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo } from './_demo/filter-demo.js';

const source =
  "const { filters, demo } = mountFilterDemo(target);\nlet wait = 500;\nconst applied = demo.stat('Applications', '0');\nlet runs = 0;\nconst apply = debounceFilter((text: string) => {\n  applied.set(String((runs += 1)));\n  filters.setQuick(text);\n}, () => wait);\nconst box = demo.input('Search', { type: 'search' }, (text) => apply(text));\nbox.addEventListener('keydown', (event) => event.key === 'Enter' && apply.flush());\ndemo.select('Debounce', [['500', '500 ms'], ['0', 'none'], ['1500', '1500 ms']], (value) => (wait = Number(value)));";

export default {
  featureId: 'GRID-A10-F07',
  title: 'Filter input debouncing',
  description:
    'A configurable debounce delays filter application while the user is still typing. Enter applies the filter immediately. This keeps typing responsive on large data sets and avoids sending a burst of requests to a server.',
  expectedBehavior:
    'The filter applies after the pause, or immediately with Enter.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'debounceFilter',
      description: 'Delays application while typing',
    },
    { kind: 'Method', name: 'flush', description: '' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const { filters, demo } = mountFilterDemo(target);
    let wait = 500;
    const applied = demo.stat('Applications', '0');
    let runs = 0;
    const apply = debounceFilter(
      (text: string) => {
        applied.set(String((runs += 1)));
        filters.setQuick(text);
      },
      () => wait,
    );
    const box = demo.input('Search', { type: 'search' }, (text) => apply(text));
    box.addEventListener(
      'keydown',
      (event) => event.key === 'Enter' && apply.flush(),
    );
    demo.select(
      'Debounce',
      [
        ['500', '500 ms'],
        ['0', 'none'],
        ['1500', '1500 ms'],
      ],
      (value) => (wait = Number(value)),
    );
  },
} satisfies Example;
