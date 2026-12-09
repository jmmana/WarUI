import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A06-F02',
  title: 'aria-controls linkage to panels',
  expected: "The button's aria-controls equals the panel id.",
  controls: [],
  setup: (accordion, _values, log, button) => {
    void customElements.whenDefined('war-accordion-item').then(async () => {
      const item = accordion.querySelector('war-accordion-item');
      await item?.updateComplete;
      const trigger = item?.shadowRoot?.querySelector('button');
      const panel = item?.shadowRoot?.querySelector('.panel');
      log(
        `aria-controls=${trigger?.getAttribute('aria-controls')} panel id=${panel?.id}`,
      );
    });
  },
});
