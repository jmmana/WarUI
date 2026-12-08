import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A09-F04', {
  title: 'Dates, times and calendars',
  text: 'Option dates follow locale, calendar and time zone.',
  props: {
    locale: 'en-GB',
    dateFormat: { dateStyle: 'full', timeZone: 'UTC' },
    options: [{ value: 'a', label: 'Launch', date: '2026-03-05T12:00:00Z' }],
  },
  setup({ element, button }) {
    button('Thai calendar', () => {
      element.locale = 'th-TH-u-ca-buddhist';
    });
  },
});
