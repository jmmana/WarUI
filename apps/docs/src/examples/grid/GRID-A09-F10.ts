import type { Example } from '../../lib/examples.js';
import { mountSortDemo, sortSamples, sortColumns } from './_demo/sort-demo.js';

const source =
  "const rule = { naturalSort: true };\nconst { sort, demo } = mountSortDemo(target, sortSamples, sortColumns, {\n  rules: { file: rule },\n});\nsort.sortColumn('file');\ndemo.toggle('Natural sort', true, (on) => {\n  rule.naturalSort = on;\n  sort.refreshSort();\n  demo.refresh();\n});";

export default {
  featureId: 'GRID-A09-F10',
  title: 'Natural Sort for Alphanumeric Values',
  description:
    "Natural sort orders embedded numbers by their numeric value, so 'file2' comes before 'file10'. The feature uses the collator's numeric option combined with the locale settings from F09. Leading zeros are handled in a defined way. Natural sort is enabled per column.",
  expectedBehavior:
    'With natural sort file2 comes before file10; without it file10 comes first.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'rules.naturalSort',
      description: 'Compare embedded numbers by value.',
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
    const rule = { naturalSort: true };
    const { sort, demo } = mountSortDemo(target, sortSamples, sortColumns, {
      rules: { file: rule },
    });
    sort.sortColumn('file');
    demo.toggle('Natural sort', true, (on) => {
      rule.naturalSort = on;
      sort.refreshSort();
      demo.refresh();
    });
  },
} satisfies Example;
