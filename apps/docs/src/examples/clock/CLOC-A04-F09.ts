import { clockSources, renderClockExample } from '../../lib/clock-example.js';
import type { Example } from '../../lib/examples.js';

const example: Example = {
  featureId: 'CLOC-A04-F09',
  title: 'Smooth or stepping second hand',
  description:
    'The second hand steps once a second or sweeps without script frames.',
  expectedBehavior:
    'Smooth sweeps continuously; with reduced motion turned on in the system it steps.',
  element: 'war-clock',
  status: 'stable',
  controls: [
    { name: 'secondHand', label: 'Second hand', type: 'select', default: 'smooth', options: [{ value: 'step', label: 'Stepping' }, { value: 'smooth', label: 'Smooth' }] },
    { name: 'paused', label: 'Paused', type: 'checkbox', default: false },
  ],
  sources: clockSources('face="analog" show-seconds second-hand="smooth"'),
  async render(target, values) {
    await renderClockExample(target, {
      face: 'analog',
      showSeconds: true,
      secondHand: values.secondHand as 'step' | 'smooth',
      paused: Boolean(values.paused),
    });
  },
};

export default example;
