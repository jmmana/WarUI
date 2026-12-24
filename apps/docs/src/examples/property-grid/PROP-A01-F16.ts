import type { WarPropertyGrid } from '@warlockcode/warui/components/property-grid/war-property-grid';
import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A01-F16',
  title: 'Dirty tracking, diff and reset',
  description:
    'The grid compares with a clean copy: isDirty, getDirtyPaths(), getDiff(), reset() and markClean().',
  expectedBehavior:
    'Edited rows are marked and the diff updates; typing the first value again removes the mark.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'format',
      label: 'diff format',
      type: 'select',
      default: 'paths',
      options: [
        { value: 'paths', label: 'paths' },
        { value: 'jsonPatch', label: 'jsonPatch' },
        { value: 'mergePatch', label: 'mergePatch' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.value = profile;\ngrid.onDirtyChange = (dirty) => console.log(dirty);\ngrid.getDiff('jsonPatch');\nawait grid.reset();\ngrid.markClean();",
  ),
  async render(target, values) {
    let show = (_: string) => {};
    let state = 'clean';
    const format = values['format'] as 'paths' | 'jsonPatch' | 'mergePatch';
    const grid: WarPropertyGrid = await renderPropertyGrid(target, {
      value: { name: 'Ada', city: 'London', langs: ['en', 'fr'] },
      onDirtyChange: (dirty) => {
        state = dirty ? 'dirty' : 'clean';
      },
    });
    const draw = () =>
      queueMicrotask(async () => {
        await grid.updateComplete;
        show(`${state}\n${JSON.stringify(grid.getDiff(format))}`);
      });
    grid.addEventListener('war-value-change', draw);
    await grid.expandAll();
    addButton(target, 'Reset all', async () => {
      await grid.reset();
      draw();
    });
    addButton(target, 'Mark clean', () => {
      grid.markClean();
      draw();
    });
    show = addPanel(target, 'Diff');
  },
};

export default example;
