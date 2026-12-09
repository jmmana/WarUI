import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A06-F03',
  title: 'Region panels labelled by their header',
  expected: 'Each panel is a region named by its header button.',
  controls: [],
  setup: (accordion, _values, log, button) => {
    void customElements.whenDefined('war-accordion-item').then(async () => {
      const item = accordion.querySelector('war-accordion-item');
      await item?.updateComplete;
      const trigger = item?.shadowRoot?.querySelector('button');
      const panel = item?.shadowRoot?.querySelector('.panel');
      log(
        `role=${panel?.getAttribute('role')} labelledby=${panel?.getAttribute('aria-labelledby')}`,
      );
    });
  },
});
