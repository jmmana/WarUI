import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A10-F13',
  title: 'refresh() after dynamic content changes',
  expected: 'refresh reads the items again and fires war-refresh.',
  controls: [],
  setup: (accordion, _values, log, button) => {
    accordion.addEventListener('war-refresh', (event) =>
      log(`refresh: ${(event as CustomEvent).detail.items} items`),
    );
    button('Add item then refresh', () => {
      const template = document.createElement('template');
      template.innerHTML =
        '<war-accordion-item header="Added"></war-accordion-item>';
      accordion.append(template.content);
      accordion.refresh();
    });
  },
});
