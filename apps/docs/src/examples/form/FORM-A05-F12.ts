import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a05f12', 'Name', 'name')}
${field('a05f12-mail', 'Mail', 'mail', 'type="email"')}`;

const example: Example = {
  featureId: 'FORM-A05-F12',
  title: 'Announcement strategies',
  description:
    'liveAnnouncements.strategy says the count, the count and the field, or the full list; onSubmitStrategy may differ and templates take {count}, {label} and {message}.',
  expectedBehavior:
    'Set and Clear are read as the strategy says; with none only announce() speaks.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'strategy',
      label: 'strategy',
      type: 'select',
      default: 'count-and-field',
      options: [
        { value: 'count-and-field', label: 'count-and-field' },
        { value: 'count', label: 'count' },
        { value: 'full', label: 'full' },
        { value: 'none', label: 'none' },
      ],
    },
  ],
  sources: demoSources(
    fields,
    "form.liveAnnouncements = { strategy: 'count-and-field', onSubmitStrategy: 'full' };",
  ),
  async render(target, values) {
    await renderFormDemo(target, {
      fields,
      properties: {
        liveAnnouncements: {
          strategy: (values['strategy'] ?? 'count-and-field') as 'count',
          onSubmitStrategy: 'full',
        },
      },
      panel: (form) => form.getErrors(),
      actions: {
        Set: (form) => form.setFieldError('name', 'Taken'),
        Clear: (form) => form.clearFieldError('name'),
      },
    });
  },
};

export default example;
