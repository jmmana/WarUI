import { backToTopLocaleExample, choice, setLocaleValue, callLocaleMethod } from '../../lib/back-to-top-locale-example.js';

export default backToTopLocaleExample({
  featureId: 'BACK-A07-F04', title: 'Calendar and time-zone formatting',
  description: 'Format dates with locale, calendar and time-zone preferences.',
  expectedBehavior: 'Change calendar and time zone to see the same instant rendered differently.',
  controls: [choice('calendar', 'Calendar', 'gregory', ['gregory', 'islamic', 'buddhist']), choice('zone', 'Time zone', 'Asia/Riyadh', ['UTC', 'Asia/Riyadh', 'Europe/Madrid'])],
  setup(button, values) {
    setLocaleValue(button, 'locale', 'ar-SA');
    setLocaleValue(button, 'calendar', String(values.calendar));
    setLocaleValue(button, 'timeZone', String(values.zone));
    setLocaleValue(button, 'dateFormat', { dateStyle: 'full', timeStyle: 'short' });
    return `2026-03-14T23:30Z → ${String(callLocaleMethod(button, 'formatDate', '2026-03-14T23:30:00Z'))}`;
  },
});
