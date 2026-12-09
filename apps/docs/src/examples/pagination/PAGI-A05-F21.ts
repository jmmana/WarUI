import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A05-F21',
  title: 'Announcement Customization & Suppression',
  description: 'Announcements can be reworded, delayed or switched off.',
  expected: 'Quick clicks produce one custom announcement; muting stops them.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
    ['announce-debounce', '500'],
  ],
  events: ['war-announce'],
  setup({ element, button }) {
    element.announceFormatter = (info: { page: number }) =>
      `Now on page ${info.page}`;
    button('Mute / unmute', () => {
      element.announceRangeChanges = !element.announceRangeChanges;
    });
  },
});
