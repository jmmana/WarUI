import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A03-F19',
  title: 'Live badge announcements',
  description:
    'announce-changes sends badge updates to one shared polite region.',
  expectedBehavior:
    'Each activation increments the badge and announces the latest value.',
  label: 'Add to cart',
  attributes: [
    ['badge', '1'],
    ['announce-changes', true],
    ['badge-label', '{count} items'],
  ],
  setup(element, log) {
    let count = 1;
    element.addEventListener('war-click', () => {
      element.setAttribute('badge', String(++count));
      log(`${count} items`);
    });
  },
});
