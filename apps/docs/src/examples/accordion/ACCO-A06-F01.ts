import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A06-F01',
  title: 'Button headers with aria-expanded',
  expected: 'Each header is a button whose aria-expanded follows the panel.',
  controls: [],
  setup: (accordion, _values, log, button) => {
    void customElements.whenDefined('war-accordion-item').then(async () => {
      const item = accordion.querySelector('war-accordion-item');
      await item?.updateComplete;
      const trigger = item?.shadowRoot?.querySelector('button');
      const panel = item?.shadowRoot?.querySelector('.panel');
      const report = () =>
        log(`aria-expanded=${trigger?.getAttribute('aria-expanded')}`);
      accordion.addEventListener(
        'war-expanded-change',
        () => void item?.updateComplete.then(report),
      );
      report();
    });
  },
});
