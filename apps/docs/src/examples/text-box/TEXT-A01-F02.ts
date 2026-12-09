import { choice } from '../../lib/element-example.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A01-F02',
  'Controlled value with valueChange',
  'The host decides the text: it can accept, uppercase or reject each edit.',
  {
    controls: [
      choice('answer', 'Host answer', 'uppercase', [
        'accept',
        'uppercase',
        'reject',
      ]),
    ],
    properties: () => ({ value: 'Ada' }),
    setup: (field, values) => {
      field.addEventListener('war-value-change', (event) => {
        const { value } = (event as CustomEvent<{ value: string }>).detail;
        if (values.answer === 'reject') return;
        Object.assign(field, {
          value: values.answer === 'uppercase' ? value.toUpperCase() : value,
        });
      });
    },
  },
);
