import { clockSources, renderClockExample } from '../../lib/clock-example.js';
import type { Example } from '../../lib/examples.js';

const example: Example = {
  featureId: 'CLOC-A01-F02',
  title: 'Fixed time',
  description:
    'A time given by the application, for reports, mockups and visual tests. It does not tick.',
  expectedBehavior:
    'The clock shows exactly that wall time in its zone and never moves.',
  element: 'war-clock',
  status: 'stable',
  controls: [
    { name: 'value', label: 'Time', type: 'text', default: '2026-01-15T09:41:00' },
    { name: 'face', label: 'Face', type: 'select', default: 'digital', options: [{ value: 'digital', label: 'Digital' }, { value: 'analog', label: 'Analog' }] },
  ],
  sources: clockSources('value="2026-01-15T09:41:00"'),
  async render(target, values) {
    await renderClockExample(target, {
      value: String(values.value),
      face: values.face as 'digital' | 'analog',
      showDate: true,
    });
  },
};

export default example;
