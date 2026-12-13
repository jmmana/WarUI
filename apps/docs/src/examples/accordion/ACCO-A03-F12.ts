import { accordionExample, faq } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A03-F12',
  title: 'Editable headers',
  expected:
    'Typing and navigation remain in the field. Escape returns focus to the trigger.',
  controls: [],
  markup: () =>
    faq().replaceAll(
      '<p slot="panel">',
      '<input slot="headerActions" aria-label="Rename section" placeholder="Rename"><p slot="panel">',
    ),
  setup: (accordion) => {
    for (const item of accordion.getItems())
      item.querySelector('input')?.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') item.focus();
      });
  },
});
