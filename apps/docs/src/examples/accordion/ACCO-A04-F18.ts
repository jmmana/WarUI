import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A04-F18',
  title: 'Content resizing during an active transition',
  expected:
    'Content added while the panel is opening is included in the final height.',
  controls: [],
  attributes: () => [['duration', '1200']],
  setup: (accordion, _values, _log, button) => {
    button('Open and add content', () => {
      accordion.open('shipping');
      accordion
        .querySelector('[slot="panel"]')!
        .append(
          Object.assign(document.createElement('p'), {
            textContent: 'Added mid-transition.',
          }),
        );
    });
  },
});
