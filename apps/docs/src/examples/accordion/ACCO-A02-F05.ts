import { check } from '../../lib/element-example.js';
import { accordionExample, faq } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A02-F05',
  title: 'Disabled items',
  expected:
    'A disabled header does nothing, and expandAll skips it unless includeDisabled is set.',
  controls: [check('include', 'includeDisabled')],
  attributes: () => [['expand-mode', 'multiple']],
  markup: () => faq({ returns: ' disabled' }),
  setup: (accordion, values, _log, button) => {
    button('expandAll()', () =>
      accordion.expandAll({ includeDisabled: !!values.include }),
    );
    button('collapseAll()', () =>
      accordion.collapseAll({ includeDisabled: !!values.include }),
    );
  },
});
