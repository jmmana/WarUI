import { accordionExample } from '../../lib/accordion-example.js';
import { choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A09-F16',
  title: 'Scroll into view on open',
  expected:
    'Opening an item whose header or panel would end up outside the viewport scrolls it into view, respecting the offset. In single mode the scroll waits for the previous item to collapse.',
  controls: [
    choice('mode', 'scrollIntoViewOnOpen', 'ifNeeded', [
      'never',
      'ifNeeded',
      'always',
    ]),
    choice('behavior', 'scrollBehavior', 'smooth', ['auto', 'smooth']),
    choice('block', 'scrollBlock', 'start', ['start', 'nearest', 'panel']),
    {
      name: 'offset',
      label: 'scrollOffset (px)',
      type: 'number',
      default: 64,
      min: 0,
      max: 200,
    },
  ],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.items = Array.from({ length: 24 }, (_, i) => ({
      value: `item-${i + 1}`,
      header: `Item ${i + 1}`,
      content: 'Details '.repeat(40),
    }));
    accordion.scrollIntoViewOnOpen = values.mode as
      'never' | 'ifNeeded' | 'always';
    accordion.scrollBehavior = values.behavior === 'auto' ? 'auto' : 'smooth';
    accordion.scrollBlock = values.block as 'start' | 'nearest' | 'panel';
    accordion.scrollOffset = Number(values.offset);
    button('scrollToItem("item-18")', () => {
      accordion.scrollToItem('item-18');
      log('Scrolled to item-18.');
    });
  },
});
