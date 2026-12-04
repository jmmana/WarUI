import { emptyStateExample } from '../../lib/empty-state-example.js';
import { choice } from '../../lib/element-example.js';

export default emptyStateExample(
  'EMPT-A07-F04',
  'Dates and time zones',
  'Switch time zones to format the same ISO timestamp.',
  choice('time-zone', 'Time zone', 'America/Bogota', [
    'America/Bogota',
    'Europe/Madrid',
    'Asia/Tokyo',
  ]),
  { type: 'coming-soon', date: '2027-01-15T17:00:00Z' },
);
