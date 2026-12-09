import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A06-F05',
  title: 'Enter and Space activation',
  expected: 'Focus a header and press Enter or Space to toggle it.',
  controls: [],
  setup: (accordion, _values, log, button) => {
    accordion.addEventListener('war-expanded-change', (event) => {
      const { value, expanded } = (
        event as CustomEvent<{ value: string; expanded: boolean }>
      ).detail;
      log(`${value} expanded=${expanded}`);
    });
  },
});
