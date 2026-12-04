import { dividerLocaleExample } from '../../lib/divider-locale-example.js';

export default dividerLocaleExample({
  featureId: 'DIVI-A07-F04',
  title: 'Dates, times and calendars',
  description: 'Format an ISO date in a selected calendar and time zone.',
  controls: [
    {
      name: 'calendar',
      label: 'Calendar',
      type: 'select',
      default: 'islamic',
      options: [
        { value: 'gregory', label: 'gregory' },
        { value: 'islamic', label: 'islamic' },
        { value: 'buddhist', label: 'buddhist' },
      ],
    },
  ],
  apiName: 'calendar / timeZone',
  label(v) {
    return '';
  },
  attributes(v) {
    return [
      ['locale', 'ar-SA'],
      ['date', '2024-03-01T12:00:00Z'],
      ['calendar', String(v.calendar)],
      ['time-zone', 'Asia/Riyadh'],
    ];
  },
  sourceLabel: '',
  sourceAttributes: [
    ['locale', 'ar-SA'],
    ['date', '2024-03-01T12:00:00Z'],
    ['calendar', 'islamic'],
    ['time-zone', 'Asia/Riyadh'],
  ],
  readout(el, v) {
    return [
      `locale: ${(el as HTMLElement & { effectiveLocale?: string }).effectiveLocale ?? el.lang}`,
      `direction: ${(el as HTMLElement & { resolvedDirection?: string }).resolvedDirection ?? getComputedStyle(el).direction}`,
      `date: ${el.shadowRoot?.querySelector('[part="text"]')?.textContent?.trim()}; zone: ${el.getAttribute('time-zone')}`,
    ];
  },
  setup(el, v) {},
});
