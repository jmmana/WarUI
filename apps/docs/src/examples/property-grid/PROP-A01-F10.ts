import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A01-F10',
  title: 'Commit timing',
  description:
    'commitMode writes while typing (input), on blur or Enter (commit), or only on Apply (manual).',
  expectedBehavior:
    'The counter shows how many changes were sent. In manual mode pending rows are marked until Apply or Discard.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'mode',
      label: 'commitMode',
      type: 'select',
      default: 'commit',
      options: [
        { value: 'commit', label: 'commit' },
        { value: 'input', label: 'input' },
        { value: 'manual', label: 'manual' },
      ],
    },
    {
      name: 'debounce',
      label: 'commitDebounceMs',
      type: 'number',
      default: 300,
      min: 0,
      max: 1000,
    },
  ],
  sources: propertyGridSources(
    "grid.commitMode = 'manual';\ngrid.onPendingChange = (pending) => console.log(pending);\nawait grid.apply(); // or grid.discard()",
  ),
  async render(target, values) {
    let count = 0;
    let show = (_: string) => {};
    await renderPropertyGrid(target, {
      commitMode: values['mode'] as 'input' | 'commit' | 'manual',
      commitDebounceMs: Number(values['debounce']),
      value: { name: 'Edge', retries: 3 },
      onPropertyChange: () => show(`onValueChange events: ${(count += 1)}`),
    });
    show = addPanel(target, 'Counter');
    show('onValueChange events: 0');
  },
};

export default example;
