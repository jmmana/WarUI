import { clockSources, renderClockExample } from '../../lib/clock-example.js';
import type { Example } from '../../lib/examples.js';

const example: Example = {
  featureId: 'CLOC-A02-F01',
  title: 'Digital clock',
  description:
    'The device time in the page language, with no options at all.',
  expectedBehavior:
    'The time changes on the minute, or on the second when seconds are shown. Pausing holds it; resuming jumps to the current time.',
  element: 'war-clock',
  status: 'stable',
  controls: [
    { name: 'hourCycle', label: 'Hour cycle', type: 'select', default: 'locale', options: [{ value: 'locale', label: 'Locale default' }, { value: 'h12', label: '12 hours' }, { value: 'h23', label: '24 hours' }] },
    { name: 'showSeconds', label: 'Seconds', type: 'checkbox', default: false },
    { name: 'showDate', label: 'Date', type: 'checkbox', default: true },
    { name: 'paused', label: 'Paused', type: 'checkbox', default: false },
    { name: 'size', label: 'Size', type: 'select', default: 'md', options: [{ value: 'sm', label: 'Small' }, { value: 'md', label: 'Medium' }, { value: 'lg', label: 'Large' }] },
  ],
  sources: clockSources('show-date'),
  async render(target, values) {
    await renderClockExample(target, {
      hourCycle:
        values.hourCycle === 'locale'
          ? undefined
          : (values.hourCycle as 'h12' | 'h23'),
      showSeconds: Boolean(values.showSeconds),
      showDate: Boolean(values.showDate),
      paused: Boolean(values.paused),
      size: values.size as 'sm' | 'md' | 'lg',
    });
  },
};

export default example;
