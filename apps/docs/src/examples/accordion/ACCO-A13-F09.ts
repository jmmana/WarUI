import { diagnoseAccordionProps } from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A13-F09',
  title: 'Single vs multiple mode discriminated types',
  expected:
    'A mismatched combination lists the diagnostic the compiler gives. A matching combination compiles cleanly.',
  controls: [
    check('multiple', 'multiple', false),
    choice('shape', 'value shape', 'string', ['string', 'string[]']),
  ],
  markup: () => '',
  setup(accordion, values, log) {
    const multiple = Boolean(values.multiple);
    const value = values.shape === 'string' ? 'shipping' : ['shipping'];
    accordion.expandMode = multiple ? 'multiple' : 'single';
    accordion.items = ['Shipping', 'Returns'].map((header) => ({
      value: header.toLowerCase(),
      header,
      content: `${header} details`,
    }));
    const diagnostics = diagnoseAccordionProps({ multiple, value });
    log(
      diagnostics.length === 0
        ? 'compiles cleanly'
        : diagnostics.map((d) => `error TS${d.code}: ${d.message}`).join('\n'),
    );
  },
});
