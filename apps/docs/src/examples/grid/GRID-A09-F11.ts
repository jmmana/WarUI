import type { Example } from '../../lib/examples.js';
import { mountSortDemo, sortSamples, sortColumns } from './_demo/sort-demo.js';

const source =
  "const options: { nullsPosition: 'first' | 'last'; emptyStringPosition: 'first' | 'last'; nanPosition: 'first' | 'last' } = { nullsPosition: 'last', emptyStringPosition: 'last', nanPosition: 'last' };\nconst { sort, demo } = mountSortDemo(target, sortSamples, sortColumns, options);\nsort.sortColumn('name');\ndemo.select('Blanks', [['last', 'Last'], ['first', 'First']], (value) => {\n  options.nullsPosition = options.emptyStringPosition = options.nanPosition = value as 'first';\n  sort.refreshSort();\n  demo.refresh();\n});";

export default {
  featureId: 'GRID-A09-F11',
  title: 'Null, Empty and NaN Placement',
  description:
    'Developers choose where null, undefined, empty strings and NaN appear: first, last, or treated like an ordinary value. The placement can either stay fixed in both directions or reverse when the sort direction reverses. Each category can be configured separately, which removes ambiguity around missing data.',
  expectedBehavior:
    'Blank names and NaN amounts stay where the select puts them in both directions.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'nullsPosition',
      description: 'first, last or value.',
    },
    {
      kind: 'Option',
      name: 'emptyStringPosition',
      description: 'Placement of empty strings.',
    },
    { kind: 'Option', name: 'nanPosition', description: 'Placement of NaN.' },
    {
      kind: 'Option',
      name: 'placementFollowsDirection',
      description: 'Reverse placement on descending sorts.',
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
    const options: {
      nullsPosition: 'first' | 'last';
      emptyStringPosition: 'first' | 'last';
      nanPosition: 'first' | 'last';
    } = {
      nullsPosition: 'last',
      emptyStringPosition: 'last',
      nanPosition: 'last',
    };
    const { sort, demo } = mountSortDemo(
      target,
      sortSamples,
      sortColumns,
      options,
    );
    sort.sortColumn('name');
    demo.select(
      'Blanks',
      [
        ['last', 'Last'],
        ['first', 'First'],
      ],
      (value) => {
        options.nullsPosition =
          options.emptyStringPosition =
          options.nanPosition =
            value as 'first';
        sort.refreshSort();
        demo.refresh();
      },
    );
  },
} satisfies Example;
