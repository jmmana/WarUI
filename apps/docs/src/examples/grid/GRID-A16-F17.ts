import type { Example } from '../../lib/examples.js';
import { mountGroupingDemo } from './_demo/grouping-demo.js';

const source =
  "import { mountGroupingDemo } from './_demo/grouping-demo.js';\n\n    let hide = true;\n    let host: ReturnType<typeof mountGroupingDemo> | undefined;\n    let text = '';\n    const frame = document.createElement('div');\n    const build = () => {\n      frame.replaceChildren();\n      host = mountGroupingDemo(frame, { grouping: { groupBy: ['region'], hideEmptyGroups: hide, groupMatchShowsChildren: true } });\n      host.kit.setQuickFilter(text);\n      host.demo.input('Search', { type: 'search', value: text }, (value) => {\n        text = value;\n        host!.kit.setQuickFilter(value);\n      });\n      host.demo.toggle('Hide empty groups', hide, (on) => {\n        hide = on;\n        build();\n      });\n    };\n    target.append(frame);\n    build();";

export default {
  featureId: 'GRID-A16-F17',
  title: 'Filtering inside groups',
  description:
    'Filters apply to leaf rows, and the group structure and aggregates recompute. Options control whether empty groups are hidden and whether aggregates reflect the filtered or the full data.',
  expectedBehavior:
    'Filtering changes leaf rows, counts and aggregates. Typing a region or rep name shows all of its rows.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'options.filter',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'options.grouping.hideEmptyGroups',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'options.grouping.aggregateScope (filtered | all)',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'options.grouping.groupMatchShowsChildren',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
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
    let hide = true;
    let host: ReturnType<typeof mountGroupingDemo> | undefined;
    let text = '';
    const frame = document.createElement('div');
    const build = () => {
      frame.replaceChildren();
      host = mountGroupingDemo(frame, {
        grouping: {
          groupBy: ['region'],
          hideEmptyGroups: hide,
          groupMatchShowsChildren: true,
        },
      });
      host.kit.setQuickFilter(text);
      host.demo.input('Search', { type: 'search', value: text }, (value) => {
        text = value;
        host!.kit.setQuickFilter(value);
      });
      host.demo.toggle('Hide empty groups', hide, (on) => {
        hide = on;
        build();
      });
    };
    target.append(frame);
    build();
  },
} satisfies Example;
