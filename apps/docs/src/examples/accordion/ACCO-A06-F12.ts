import { choice } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A06-F12',
  title: 'State announcements',
  expected:
    'API changes combine into a localisable polite announcement; header activation is silent in programmatic mode.',
  controls: [
    choice('announce', 'Announcements', 'programmatic', [
      'off',
      'programmatic',
      'all',
    ]),
  ],
  attributes: (v) => [
    ['announce', String(v.announce)],
    ['expand-mode', 'multiple'],
  ],
  setup: (list, _v, log, button) => {
    button('Expand two sections', () => {
      list.open('shipping');
      list.open('returns');
    });
    list.addEventListener('war-item-expand', () =>
      log('Listen for the debounced polite announcement.'),
    );
  },
});
