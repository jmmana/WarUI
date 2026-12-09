import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A10-F02',
  title: 'Full lifecycle sequence',
  expected:
    'One toggle fires before-expand, item-expand and expanded-change in that order.',
  controls: [],
  setup: (accordion, _values, log) => {
    const seen: string[] = [];
    for (const name of [
      'before-expand',
      'before-collapse',
      'item-expand',
      'item-collapse',
      'expanded-change',
    ])
      accordion.addEventListener(`war-${name}`, () => {
        seen.push(name);
        log(seen.slice(-4).join(' > '));
      });
  },
});
