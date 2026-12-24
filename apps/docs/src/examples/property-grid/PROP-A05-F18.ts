import type { Example } from '../../lib/examples.js';
import {
  renderPropertyGrid,
  propertyGridSources,
  addButton,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A05-F18',
  title: 'Rows that wait for the edit to end',
  description:
    'sorting.autoResort says when a row moves after its value changed: onCommit (default), never until refreshSort(), or immediate.',
  expectedBehavior:
    'The rows go by their value. With onCommit the edited row moves when the editor closes; with never, after refreshSort(); with immediate, while typing.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'resort',
      label: 'sorting.autoResort',
      type: 'select',
      default: 'onCommit',
      options: [
        { value: 'onCommit', label: 'onCommit' },
        { value: 'never', label: 'never' },
        { value: 'immediate', label: 'immediate' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.sortMode = 'alphabetical';\ngrid.sorting = { autoResort: 'onCommit', key: (_, name) => grid.value[name] };\ngrid.refreshSort();",
  ),
  async render(target, values) {
    const value: Record<string, string> = {
      first: 'bravo',
      second: 'charlie',
      third: 'delta',
    };
    const made: { value?: () => unknown } = {};
    const grid = await renderPropertyGrid(target, {
      sortMode: 'alphabetical',
      sorting: {
        autoResort: values['resort'] as 'onCommit' | 'never' | 'immediate',
        key: (_, name) =>
          (made.value?.() as typeof value | undefined)?.[name] ?? value[name]!,
      },
      value,
    });
    made.value = () => grid.value;
    addButton(target, 'refreshSort()', () => grid.refreshSort());
  },
};

export default example;
