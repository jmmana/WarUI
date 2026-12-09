import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A09-F17',
  title: 'Localised live-region announcements',
  description: 'Announcements use the localized summary.',
  expected: 'The log shows Spanish announcements.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
    ['lang', 'es'],
  ],
  events: ['war-announce'],
});
