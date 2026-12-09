import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A03-F08',
  title: 'Trigger zone affordance and hit-area sizing',
  expected:
    'Each header is at least 44px tall with a pointer cursor; its size is shown.',
  controls: [],
  setup: (accordion, _values, log, button) => {
    void customElements.whenDefined('war-accordion-item').then(async () => {
      const item = accordion.querySelector('war-accordion-item');
      await item?.updateComplete;
      const trigger = item?.shadowRoot?.querySelector('button');
      const panel = item?.shadowRoot?.querySelector('.panel');
      const box = trigger?.getBoundingClientRect();
      log(`header ${box?.width}x${box?.height}`);
    });
  },
});
