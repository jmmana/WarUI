import { clockSources, renderClockExample } from '../../lib/clock-example.js';
import type { Example } from '../../lib/examples.js';

const example: Example = {
  featureId: 'CLOC-A06-F01',
  title: 'World clock board',
  description:
    'Several clocks in one element, each with its day and hour difference from your zone.',
  expectedBehavior:
    'The cards wrap to the width available and tick together.',
  element: 'war-clock',
  status: 'stable',
  controls: [
    { name: 'face', label: 'Face', type: 'select', default: 'digital', options: [{ value: 'digital', label: 'Digital' }, { value: 'analog', label: 'Analog' }] },
    { name: 'hourCycle', label: 'Hour cycle', type: 'select', default: 'locale', options: [{ value: 'locale', label: 'Locale default' }, { value: 'h12', label: '12 hours' }, { value: 'h23', label: '24 hours' }] },
    { name: 'showDayNight', label: 'Day or night', type: 'checkbox', default: true },
  ],
  sources: clockSources('zones="America/Bogota, Europe/Madrid, Asia/Tokyo" show-day-night'),
  async render(target, values) {
    await renderClockExample(target, {
      zones: [
        { timeZone: 'America/Bogota', label: 'Bogotá' },
        { timeZone: 'Europe/Madrid', label: 'Madrid' },
        { timeZone: 'America/New_York' },
        { timeZone: 'Asia/Tokyo' },
      ],
      face: values.face as 'digital' | 'analog',
      hourCycle:
        values.hourCycle === 'locale'
          ? undefined
          : (values.hourCycle as 'h12' | 'h23'),
      showDayNight: Boolean(values.showDayNight),
    });
  },
};

export default example;
