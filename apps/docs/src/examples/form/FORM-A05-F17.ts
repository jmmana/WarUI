import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a05f17', 'Name', 'name')}
${field('a05f17-mail', 'Mail', 'mail', 'type="email"')}`;

const example: Example = {
  featureId: 'FORM-A05-F17',
  title: 'When server messages go',
  description:
    'externalErrorClearOn is change, blur, submit, revalidate or manual, for the form or a field; clearErrors({ source }) takes off server, manual or client messages only.',
  expectedBehavior:
    'With change, typing takes the server message off and the rules stay.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'clearOn',
      label: 'clearOn',
      type: 'select',
      default: 'change',
      options: [
        { value: 'change', label: 'change' },
        { value: 'blur', label: 'blur' },
        { value: 'submit', label: 'submit' },
        { value: 'manual', label: 'manual' },
      ],
    },
  ],
  sources: demoSources(
    fields,
    "form.externalErrorClearOn = 'blur';\nform.clearErrors({ source: 'server' });",
  ),
  async render(target, values) {
    await renderFormDemo(target, {
      fields,
      properties: { externalErrorClearOn: values['clearOn'] as 'change' },
      panel: (form) => form.getErrors(),
      actions: {
        'Server says': (form) =>
          form.setExternalErrors({ name: 'Taken', mail: 'Bounced' }),
        'Clear server': (form) => form.clearErrors({ source: 'server' }),
      },
    });
  },
};

export default example;
