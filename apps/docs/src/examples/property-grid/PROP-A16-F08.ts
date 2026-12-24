import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A16-F08',
  title: 'A new edit drops the redo steps',
  description:
    'war-history-branch-discarded lists the steps dropped, oldest first, with their label, paths and time.',
  expectedBehavior:
    'Make 4 edits, undo twice and edit again: Redo does nothing and the two dropped steps are listed.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [],
  sources: propertyGridSources(
    "grid.addEventListener('war-history-branch-discarded', ({ detail }) => console.log(detail.entries));",
    ' toolbar',
  ),
  async render(target) {
    let show: (text: string) => void = () => {};
    let edits = 0;
    const grid = await renderPropertyGrid(
      target,
      { toolbar: true, value: { width: 0, height: 0 } },
      {
        'war-history-branch-discarded': (event) => {
          const { entries } = (
            event as CustomEvent<{ entries: { label: string }[] }>
          ).detail;
          show(`Dropped: ${entries.map((one) => one.label).join(', ')}`);
        },
      },
    );
    const edit = () =>
      grid.setValue(++edits % 2 ? 'width' : 'height', edits * 10, {
        record: true,
      });
    addButton(target, 'Make 4 edits', async () => {
      for (let i = 0; i < 4; i++) await edit();
    });
    addButton(target, 'Undo twice', async () => {
      await grid.undo();
      await grid.undo();
    });
    addButton(target, 'Make new edit', edit);
    show = addPanel(target, 'Dropped steps');
    show('Dropped: none');
  },
};

export default example;
