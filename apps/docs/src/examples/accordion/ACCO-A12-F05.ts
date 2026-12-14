import {
  createWarTestInspector,
  inspectAccordion,
  type WarAccordionSelectorFormat,
} from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A12-F05',
  title: 'Test selector inspector overlay',
  expected:
    'The overlay lists each part with its selector in the chosen format. Copy fires onSelectorCopy with the part name and selector. Layout and the accessibility tree are unchanged.',
  controls: [
    check('overlay', 'overlay', true),
    choice('format', 'format', 'testid', ['testid', 'role', 'css']),
  ],
  markup: () => '',
  setup(accordion, values, log) {
    accordion.testIds = 'always';
    accordion.items = [
      { value: 'shipping', header: 'Shipping', content: 'Ships in 2 days' },
      { value: 'returns', header: 'Returns', content: '30 day returns' },
    ];
    const format = String(values.format) as WarAccordionSelectorFormat;
    const inspector = createWarTestInspector(accordion, {
      format,
      onSelectorCopy: ({ part, selector }) => log(`copied ${part}: ${selector}`),
    });
    void accordion.updateComplete.then(() => {
      if (values.overlay) inspector.enable();
      const first = inspectAccordion(accordion, format).find(
        (entry) => entry.part === 'trigger',
      );
      if (first) inspector.copy(first.part, first.element);
    });
  },
});
