import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a05f16', 'Name', 'name')}
${field('a05f16-mail', 'Mail', 'mail', 'type="email"')}`;

const example: Example = {
  featureId: 'FORM-A05-F16',
  title: 'Messages of the whole form',
  description:
    'A message of no field goes to the banner or the summary (formErrorPlacement); formErrorDismissible adds a button that hides the banner. unmappedErrorPolicy says what becomes of an unknown path.',
  expectedBehavior:
    'The banner takes the focus; dismissing it keeps the error.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'placement',
      label: 'placement',
      type: 'select',
      default: 'banner',
      options: [
        { value: 'banner', label: 'banner' },
        { value: 'summary-only', label: 'summary-only' },
        { value: 'both', label: 'both' },
      ],
    },
  ],
  sources: demoSources(
    fields,
    "form.formErrorDismissible = true;\nawait form.setExternalErrors({ '': 'Card declined' }, { focus: true });",
  ),
  async render(target, values) {
    await renderFormDemo(target, {
      fields,
      properties: {
        errorSummary: (values['placement'] ?? 'banner') !== 'banner',
        formErrorPlacement: (values['placement'] ?? 'banner') as 'banner',
        formErrorDismissible: true,
      },
      panel: (form) => form.getErrors(),
      actions: {
        Declined: (form) =>
          form.setExternalErrors({ '': 'Card declined' }, { focus: true }),
        Unknown: (form) =>
          form.setExternalErrors({ nowhere: 'Session expired' }),
      },
    });
  },
};

export default example;
