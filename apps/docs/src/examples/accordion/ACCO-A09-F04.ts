import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';
import {
  queryButtons,
  reportFilter,
  searchFaq,
} from '../../lib/accordion-search-example.js';

export default accordionExample({
  id: 'ACCO-A09-F04',
  title: 'Auto-expand matching items',
  expected:
    'Items whose content matches open; clearing the search restores the earlier state.',
  controls: [
    choice('mode', 'Auto expand', 'content', ['none', 'content', 'all']),
    check('restore', 'Restore on clear', true),
    {
      name: 'max',
      label: 'Max auto expanded',
      type: 'number',
      default: 0,
      min: 0,
      max: 8,
    },
    check('multiple', 'Multiple expand', true),
  ],
  attributes: (v) => [
    ['searchable', true],
    ['search-scope', 'both'],
    ['highlight-matches', true],
    ['expand-mode', v.multiple ? 'multiple' : 'single'],
    ['auto-expand-matches', String(v.mode)],
    ['max-auto-expanded', String(v.max)],
    ...(v.restore ? ([['restore-expanded-on-clear', true]] as const) : []),
  ],
  markup: () => searchFaq(8, { 'item-7': ' default-open' }),
  setup: (accordion, _v, log, button) => {
    accordion.addEventListener('war-expanded-change', (event) => {
      const { value, source } = (event as CustomEvent).detail;
      log(`expanded-change: ${value} (${source})`);
    });
    queryButtons(accordion, button, ['API key', 'refund']);
  },
});
