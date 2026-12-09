import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A08-F14',
  title: 'Polite live-region announcements',
  description: 'Page changes are announced politely.',
  expected: 'Change page; the log shows what is announced.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
  ],
  events: ['war-announce'],
});
