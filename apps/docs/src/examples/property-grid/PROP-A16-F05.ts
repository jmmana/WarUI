import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A16-F05',
  title: 'Stack size',
  description:
    'history.limit caps the steps kept, to undo and to redo; the oldest go first and war-history-evicted says how many. 0 keeps every step. To turn history off use history: false or history.enabled: false.',
  expectedBehavior:
    'With limit 5, ten edits leave five to undo and five are told as dropped. Lowering the limit trims at once.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'limit',
      label: 'history.limit (0: no limit)',
      type: 'number',
      default: 5,
      min: 0,
      max: 50,
    },
  ],
  sources: propertyGridSources(
    "grid.history = { limit: 5 };\ngrid.addEventListener('war-history-evicted', ({ detail }) => console.log(detail.count));\ngrid.getHistoryLength();",
    ' toolbar',
  ),
  async render(target, values) {
    let dropped = 0;
    let show: (text: string) => void = () => {};
    const say = () =>
      show(`steps: ${grid.getHistoryLength()}, dropped: ${dropped}`);
    const grid = await renderPropertyGrid(
      target,
      {
        toolbar: true,
        history: { limit: Number(values['limit']) },
        value: { name: 'Lamp', count: 0 },
      },
      {
        'war-history-evicted': (event) => {
          dropped += (event as CustomEvent<{ count: number }>).detail.count;
        },
        'war-history-change': () => say(),
        'war-value-change': () => queueMicrotask(say),
      },
    );
    addButton(target, 'Make 10 edits', async () => {
      // Always up: an edit that changes nothing adds no step.
      for (let i = 0; i < 10; i++) {
        const { count } = grid.value as { count: number };
        await grid.setValue('count', count + 1, { record: true });
      }
    });
    show = addPanel(target, 'Stack');
    say();
  },
};

export default example;
