import { clockSources, renderClockExample } from '../../lib/clock-example.js';
import type { Example } from '../../lib/examples.js';

const example: Example = {
  featureId: 'CLOC-A05-F01',
  title: 'Time zone, offset and difference',
  description:
    'Any IANA time zone, with its name or offset, the date there and the distance from your zone. Daylight saving follows the zone rules.',
  expectedBehavior:
    'The time, offset and day change with the zone.',
  element: 'war-clock',
  status: 'stable',
  controls: [
    { name: 'timeZone', label: 'Time zone', type: 'select', default: 'Asia/Tokyo', options: [{ value: 'Asia/Tokyo', label: 'Tokyo' }, { value: 'America/New_York', label: 'New York' }, { value: 'Europe/London', label: 'London' }, { value: 'Asia/Kolkata', label: 'Kolkata' }, { value: 'Australia/Adelaide', label: 'Adelaide' }] },
    { name: 'zoneDisplay', label: 'Zone line', type: 'select', default: 'offset', options: [{ value: 'none', label: 'Hidden' }, { value: 'offset', label: 'Offset' }, { value: 'name', label: 'Name' }] },
    { name: 'hourCycle', label: 'Hour cycle', type: 'select', default: 'locale', options: [{ value: 'locale', label: 'Locale default' }, { value: 'h12', label: '12 hours' }, { value: 'h23', label: '24 hours' }] },
    { name: 'showDate', label: 'Date', type: 'checkbox', default: true },
    { name: 'showDifference', label: 'Difference', type: 'checkbox', default: true },
    { name: 'showDayNight', label: 'Day or night', type: 'checkbox', default: true },
  ],
  sources: clockSources('time-zone="Asia/Tokyo" zone-display="offset" show-date show-difference'),
  async render(target, values) {
    await renderClockExample(target, {
      timeZone: String(values.timeZone),
      zoneDisplay: values.zoneDisplay as 'offset',
      hourCycle:
        values.hourCycle === 'locale'
          ? undefined
          : (values.hourCycle as 'h12' | 'h23'),
      showDate: Boolean(values.showDate),
      showDifference: Boolean(values.showDifference),
      showDayNight: Boolean(values.showDayNight),
    });
  },
};

export default example;
