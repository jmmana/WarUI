import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A05-F20',
  title: 'Live-Region Announcement of Range Changes',
  description: 'Range changes are announced in a polite live region.',
  expected: 'After a page change the log shows the announced text.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
  ],
  events: ['war-announce'],
});
