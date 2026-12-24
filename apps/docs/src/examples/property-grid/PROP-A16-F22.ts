import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A16-F22',
  title: 'Undo with a remote save',
  description:
    'A property with setValueAsync is written and recorded once the app accepts it. Undo and redo are sent too, in order, or are off while something is pending.',
  expectedBehavior:
    'Set the speed: the row is busy, and Undo works once it is saved. With every save failing, the value stays as it was.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'latency',
      label: 'latency (ms)',
      type: 'number',
      default: 800,
      min: 0,
      max: 2000,
    },
    {
      name: 'failures',
      label: 'failure rate (%)',
      type: 'number',
      default: 0,
      min: 0,
      max: 100,
    },
    {
      name: 'mode',
      label: 'history.asyncMode',
      type: 'select',
      default: 'queue',
      options: [
        { value: 'queue', label: 'queue' },
        { value: 'block', label: 'block' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.descriptors = { speed: { setValueAsync: (value, { signal }) => fetch('/speed', { method: 'PUT', body: String(value), signal }) } };\ngrid.addEventListener('war-history-operation-failed', ({ detail }) => console.log(detail.operation, detail.error));",
  ),
  async render(target, values) {
    let show: (text: string) => void = () => {};
    let sent = 0;
    // A device far away; it refuses its share of what it is sent.
    const setValueAsync = (value: unknown) =>
      new Promise<void>((done, fail) => {
        const at = (sent += 37) % 100;
        setTimeout(() => {
          if (at < Number(values['failures']))
            return fail(new Error('refused'));
          show(`device speed: ${String(value)}`);
          done();
        }, Number(values['latency']));
      });
    const grid = await renderPropertyGrid(
      target,
      {
        toolbar: true,
        history: { asyncMode: values['mode'] as 'queue' | 'block' },
        descriptors: { speed: { label: 'Speed', setValueAsync } },
        value: { speed: 10, name: 'Fan' },
      },
      {
        'war-history-operation-failed': (event) =>
          show(
            `failed: ${(event as CustomEvent<{ operation: string }>).detail.operation}`,
          ),
      },
    );
    addButton(target, 'Faster', () =>
      grid.setValue('speed', (grid.value as { speed: number }).speed + 5, {
        record: true,
      }),
    );
    addButton(target, 'Undo', () => grid.undo());
    show = addPanel(target, 'Device');
    show('device speed: 10');
  },
};

export default example;
