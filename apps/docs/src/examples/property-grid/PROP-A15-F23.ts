import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const records = [
  { title: 'Report', width: 300 },
  { title: 'Invoice', width: 420 },
  { title: 'Letter', width: 210 },
];

const example: Example = {
  featureId: 'PROP-A15-F23',
  title: 'Guard of unsaved changes',
  description:
    'replaceData asks before unsaved changes are lost, and the browser warns before the page closes with them.',
  expectedBehavior:
    'With the guard on, picking another record shows Save, Discard and Cancel. Discard switches; Cancel stays.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'guard',
      label: 'guardUnsavedChanges',
      type: 'boolean',
      default: true,
    },
    { name: 'custom', label: 'custom prompt', type: 'boolean', default: false },
  ],
  sources: propertyGridSources(
    "grid.guardUnsavedChanges = true;\nawait grid.replaceData(record);\nawait grid.replaceData(record, { force: true });\ngrid.addEventListener('war-before-data-replace', (event) => {});",
  ),
  async render(target, values) {
    const grid = await renderPropertyGrid(target, {
      value: { ...records[0] },
      updateStrategy: 'mutate',
      dirtyIndicator: 'dot',
    });
    grid.guardUnsavedChanges = values['guard'] !== false;
    if (values['custom'])
      grid.guardPrompt = async ({ paths }) => {
        const answer = addPanel(target, 'Custom prompt');
        answer(`Changed: ${paths.join(', ')}`);
        const choice = document.createElement('p');
        target.append(choice);
        return new Promise((resolve) => {
          for (const name of ['save', 'discard', 'cancel'] as const) {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = name;
            button.addEventListener('click', () => {
              choice.remove();
              resolve(name);
            });
            choice.append(button, ' ');
          }
        });
      };
    await grid.setValue('title', 'My report');
    for (const record of records) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = record.title;
      button.addEventListener('click', () => {
        void grid.replaceData({ ...record });
      });
      target.append(button);
    }
  },
};

export default example;
