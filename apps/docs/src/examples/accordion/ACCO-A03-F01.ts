import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A03-F01',
  title: 'Whole-header trigger (default)',
  expected: 'Clicking anywhere on the header row toggles its panel.',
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
