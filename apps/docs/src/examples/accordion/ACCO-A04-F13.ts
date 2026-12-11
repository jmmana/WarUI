import { accordionExample, item } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A04-F13',
  title: 'Content resizing while open',
  expected: 'Growing the content of an open panel resizes it without a jump.',
  controls: [],
  attributes: () => [['duration', '400']],
  markup: () => item('grow', 'Growing', ' default-open'),
  setup: (accordion, _values, _log, button) => {
    const panel = accordion.querySelector('[slot="panel"]')!;
    button('Add a paragraph', () =>
      panel.append(
        Object.assign(document.createElement('p'), {
          textContent: 'More content.',
        }),
      ),
    );
  },
});
