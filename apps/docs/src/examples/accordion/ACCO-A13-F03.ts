import { generateAccordionSource } from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A13-F03',
  title: 'Synchronized viewable source',
  expected:
    'The source updates live as controls change. The only-changed view leaves out props that equal the defaults.',
  controls: [
    choice('framework', 'framework', 'html', ['html', 'react', 'vue', 'angular']),
    check('multiple', 'multiple', false),
    check('onlyChanged', 'only changed props', false),
  ],
  markup: () => '',
  setup(accordion, values, log) {
    accordion.items = ['Shipping', 'Returns', 'Warranty'].map((header) => ({
      value: header.toLowerCase(),
      header,
      content: `${header} details`,
    }));
    log(
      generateAccordionSource(
        values.framework as 'html',
        { multiple: Boolean(values.multiple) },
        { onlyChanged: Boolean(values.onlyChanged) },
      ),
    );
  },
});
