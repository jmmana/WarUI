import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A15-F22',
  title: 'Changes from outside and conflicts',
  description:
    'updateSource takes new data without losing the edits and raises a conflict where both sides changed.',
  expectedBehavior:
    'A remote change to a clean row applies quietly. On an edited row it shows both values until you keep yours or take theirs.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'path',
      label: 'the source changes',
      type: 'select',
      default: 'title',
      options: [
        { value: 'title', label: 'title (edited here)' },
        { value: 'width', label: 'width (edited here)' },
        { value: 'author', label: 'author (not edited)' },
      ],
    },
    {
      name: 'policy',
      label: 'policy',
      type: 'select',
      default: 'rebaseClean',
      options: [
        { value: 'rebaseClean', label: 'rebaseClean' },
        { value: 'keepLocal', label: 'keepLocal' },
        { value: 'replaceAll', label: 'replaceAll' },
      ],
    },
  ],
  sources: propertyGridSources(
    "await grid.updateSource(remote, { policy: 'rebaseClean' });\ngrid.getConflicts();\nawait grid.resolveConflict('title', 'remote');",
  ),
  async render(target, values) {
    let remote = { title: 'Report', width: 300, author: 'Ada' };
    const grid = await renderPropertyGrid(target, {
      value: { ...remote },
      updateStrategy: 'mutate',
      dirtyIndicator: 'dot',
    });
    await grid.setValue('title', 'My report');
    await grid.setValue('width', 320);
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Simulate a remote change';
    let count = 0;
    button.addEventListener('click', () => {
      const path = values['path'] as keyof typeof remote;
      count += 1;
      remote = {
        ...remote,
        [path]: path === 'width' ? 400 + count : `Remote ${count}`,
      };
      void grid
        .updateSource(remote, { policy: values['policy'] as 'rebaseClean' })
        .then(update);
    });
    target.append(button);
    const show = addPanel(target, 'Conflicts');
    const update = () =>
      show(JSON.stringify(grid.getConflicts(), null, 2) || '[]');
    grid.addEventListener('war-value-change', () => queueMicrotask(update));
    update();
  },
};

export default example;
