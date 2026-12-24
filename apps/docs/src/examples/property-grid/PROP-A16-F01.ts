import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const sample = () => ({
  text: 'Ok',
  width: 120,
  color: 'teal',
  visible: true,
});

const example: Example = {
  featureId: 'PROP-A16-F01',
  title: 'Built-in undo and redo',
  description:
    'Each committed edit is one step. History is on by default with 100 steps; history: false or history.enabled: false turns it off and drops the steps. It keeps the old values in memory, so lower history.limit or turn it off for very large values.',
  expectedBehavior:
    'Change width from 120 to 200 and press Undo: the grid and the object say 120 again. With history off, Undo does nothing.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    { name: 'history', label: 'history', type: 'checkbox', default: true },
  ],
  sources: propertyGridSources(
    "grid.history = true; // false turns it off\ngrid.value = { text: 'Ok', width: 120 };\nawait grid.undo();\nawait grid.redo();",
    ' toolbar',
  ),
  async render(target, values) {
    let show: (text: string) => void = () => {};
    const say = () => show(JSON.stringify(grid.getValue()));
    const grid = await renderPropertyGrid(
      target,
      {
        toolbar: true,
        history: Boolean(values['history']),
        value: sample(),
      },
      { 'war-value-change': () => say() },
    );
    addButton(target, 'Undo', () => grid.undo());
    addButton(target, 'Redo', () => grid.redo());
    addButton(target, 'Reset sample object', () => {
      grid.value = sample();
      void grid.updateComplete.then(say);
    });
    show = addPanel(target, 'Bound object');
    say();
  },
};

export default example;
