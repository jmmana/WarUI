import { clockSources, renderClockExample } from '../../lib/clock-example.js';
import type { Example } from '../../lib/examples.js';

const example: Example = {
  featureId: 'CLOC-A01-F03',
  title: 'Offset against a server clock',
  description:
    'Adds the difference between the server and the device to the device clock.',
  expectedBehavior:
    'The clock runs ahead or behind by the offset and keeps ticking on its own boundaries.',
  element: 'war-clock',
  status: 'stable',
  controls: [
    { name: 'minutes', label: 'Server ahead by (minutes)', type: 'number', default: 5 },
  ],
  sources: clockSources('clock-offset="300000" show-seconds'),
  async render(target, values) {
    await renderClockExample(target, {
      clockOffset: Number(values.minutes) * 60_000,
      showSeconds: true,
    });
  },
};

export default example;
