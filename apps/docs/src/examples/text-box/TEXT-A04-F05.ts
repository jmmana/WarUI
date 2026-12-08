import { choice } from '../../lib/element-example.js';
import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A04-F05',
  'Configurable Validation Triggers',
  'Choose when the message appears: on blur, on every input or only on submit.',
  {
    controls: [choice('when', 'Trigger', 'blur', ['blur', 'input', 'submit'])],
    attributes: [
      ['required', true],
      ['minlength', '4'],
    ],
    form: true,
    properties: (values) => ({ validationTrigger: values.when }),
  },
);
