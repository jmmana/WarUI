import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A06-F15',
  title: 'Target size compliance',
  expected: 'Every header is at least 44 pixels tall.',
  controls: [],
  setup: (accordion, _values, log) => {
    requestAnimationFrame(() => {
      const heights = accordion
        .getItems()
        .map((entry) =>
          Math.round(
            entry.shadowRoot?.querySelector('button')?.getBoundingClientRect()
              .height ?? 0,
          ),
        );
      log(`header heights: ${heights.join(', ')} px`);
    });
  },
});
