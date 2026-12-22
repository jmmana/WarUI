import { clockSources, renderClockExample } from '../../lib/clock-example.js';
import type { Example } from '../../lib/examples.js';

const example: Example = {
  featureId: 'CLOC-A03-F01',
  title: 'Analog face',
  description:
    'An SVG face with ticks, numerals and hands. The time is also there as text for screen readers.',
  expectedBehavior:
    'Numerals and ticks change at once; the face stays sharp at every size.',
  element: 'war-clock',
  status: 'stable',
  controls: [
    { name: 'numerals', label: 'Numerals', type: 'select', default: 'arabic', options: [{ value: 'arabic', label: 'Arabic' }, { value: 'roman', label: 'Roman' }, { value: 'quarters', label: 'Quarters' }, { value: 'none', label: 'None' }] },
    { name: 'ticks', label: 'Ticks', type: 'select', default: 'all', options: [{ value: 'all', label: 'All' }, { value: 'hours', label: 'Hours' }, { value: 'none', label: 'None' }] },
    { name: 'showSeconds', label: 'Second hand', type: 'checkbox', default: true },
    { name: 'size', label: 'Size', type: 'select', default: 'md', options: [{ value: 'sm', label: 'Small' }, { value: 'md', label: 'Medium' }, { value: 'lg', label: 'Large' }] },
  ],
  sources: clockSources('face="analog" show-seconds'),
  async render(target, values) {
    await renderClockExample(target, {
      face: 'analog',
      numerals: values.numerals as 'arabic',
      ticks: values.ticks as 'all',
      showSeconds: Boolean(values.showSeconds),
      size: values.size as 'sm' | 'md' | 'lg',
    });
  },
};

export default example;
