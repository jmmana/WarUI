import { cardExample, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A09-F10',
  title: 'Calendar and time-zone aware timestamps',
  expectedBehavior:
    'The same instant is shown in the chosen time zone and calendar; invalid identifiers fall back to the defaults.',
  controls: [
    choice('time-zone', 'Time zone', 'Asia/Tokyo', [
      'UTC',
      'Asia/Tokyo',
      'America/New_York',
      'Mars/Base',
    ]),
    choice('calendar', 'Calendar', 'buddhist', [
      'gregory',
      'buddhist',
      'islamic',
      'japanese',
    ]),
  ],
  attributes: {
    heading: 'Launch',
    published: '2026-03-04T23:30:00Z',
    'date-style': 'long',
    'time-style': 'short',
    lang: 'en',
  },
});
