import type { WarPropertyEditorContext } from '@warlockcode/warui/components/property-grid/war-property-grid';
import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A16-F10',
  title: 'One step for a compound edit',
  description:
    'The commits a custom editor makes between beginGroup and endGroup are one undo step, and their records share batchId. history.autoGroupCompound false keeps them apart.',
  expectedBehavior:
    'Press Change font, then Undo: all three go back at once. With autoGroupCompound off it takes three undos.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'group',
      label: 'history.autoGroupCompound',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: propertyGridSources(
    "grid.descriptors = { pick: { editor: (context) => {\n  context.beginGroup('Change font');\n  // grid.setValue for each part\n  context.endGroup();\n} } };",
  ),
  async render(target, values) {
    let show: (text: string) => void = () => {};
    let edit: WarPropertyEditorContext;
    const button = target.ownerDocument.createElement('button');
    button.type = 'button';
    button.textContent = 'Change font';
    button.addEventListener('click', () => {
      edit.beginGroup('Change font');
      void grid.setValue('family', 'Serif', { record: true });
      void grid.setValue('size', 18, { record: true });
      void grid.setValue('weight', 700, { record: true });
      edit.endGroup();
    });
    const grid = await renderPropertyGrid(
      target,
      {
        history: { autoGroupCompound: Boolean(values['group']) },
        descriptors: {
          pick: {
            label: 'Font dialog',
            editor: (context) => {
              edit = context;
              return button;
            },
          },
          family: {},
          size: {},
          weight: {},
        },
        value: { pick: '', family: 'Sans', size: 12, weight: 400 },
      },
      {
        'war-history-change': () => show(`steps: ${grid.getHistoryLength()}`),
      },
    );
    addButton(target, 'Undo', () => grid.undo());
    show = addPanel(target, 'History');
  },
};

export default example;
