import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A16-F07',
  title: 'Clear the history, or keep it across objects',
  description:
    'history.resetOn says whether the steps go when another object is bound; history.perObject gives each object its own. With resetOn never, undoing a step of an object that is not shown writes a new copy and sends only war-value-change: the app has to save that copy.',
  expectedBehavior:
    'Edit A, show B and press Undo. With selectionChange nothing happens; with never, A goes back while B stays on screen; with perObject, B has its own steps.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'resetOn',
      label: 'history.resetOn',
      type: 'select',
      default: 'selectionChange',
      options: [
        { value: 'selectionChange', label: 'selectionChange' },
        { value: 'never', label: 'never' },
      ],
    },
    {
      name: 'perObject',
      label: 'history.perObject',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: propertyGridSources(
    "grid.history = { resetOn: 'never' };\ngrid.addEventListener('war-value-change', ({ detail }) => {\n  // Also for an object that is not shown: keep its new copy.\n  objects[nameOf(detail.path)] = detail.value;\n});\nawait grid.clearHistory();",
  ),
  async render(target, values) {
    const saved: Record<string, { name: string; size: number }> = {
      A: { name: 'A', size: 10 },
      B: { name: 'B', size: 20 },
      C: { name: 'C', size: 30 },
    };
    let show: (text: string) => void = () => {};
    const say = () => show(JSON.stringify(saved));
    const grid = await renderPropertyGrid(
      target,
      {
        history: {
          resetOn: values['resetOn'] as 'never' | 'selectionChange',
          perObject: Boolean(values['perObject']),
        },
        value: saved['A']!,
        descriptors: { name: { readOnly: true } },
      },
      {
        'war-value-change': (event) => {
          // The name says whose copy this is, shown or not.
          const { value } = (event as CustomEvent<{ value: typeof saved.A }>)
            .detail;
          saved[value!.name] = value!;
          say();
        },
      },
    );
    for (const name of Object.keys(saved))
      addButton(target, `Show ${name}`, () => {
        grid.value = saved[name];
      });
    addButton(target, 'Undo', () => grid.undo());
    addButton(target, 'Clear', () => grid.clearHistory());
    show = addPanel(target, 'Saved objects');
    say();
  },
};

export default example;
