import type { WarPropertyGrid } from '@warlockcode/warui/components/property-grid/war-property-grid';
import type { Example } from '../../lib/examples.js';
import {
  addButton,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A01-F03',
  title: 'Controlled mode',
  description:
    'The host owns value: the grid shows it and only proposes changes through onValueChange.',
  expectedBehavior:
    'With the parent accepting, edits apply. Otherwise the cell goes back to the parent value and the revert is announced.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'accepts',
      label: 'Parent accepts changes',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: propertyGridSources(
    "let state = { name: 'Node A', x: 10, y: 20 };\ngrid.value = state;\ngrid.onValueChange = (next) => {\n  state = next;\n  grid.value = state;\n};",
  ),
  async render(target, values) {
    let grid: WarPropertyGrid | undefined;
    grid = await renderPropertyGrid(target, {
      value: { name: 'Node A', x: 10, y: 20 },
      onValueChange: (next: object) => {
        if (values['accepts']) grid!.value = next;
      },
    });
    addButton(target, 'Set x = 999 from the parent', () => {
      grid!.value = { ...grid!.value, x: 999 };
    });
  },
};

export default example;
