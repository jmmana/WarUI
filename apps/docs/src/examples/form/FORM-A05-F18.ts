import type { Example } from '../../lib/examples.js';
import { ACTIONS } from '../../lib/form-example.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `<fieldset data-war-group="contact"><legend>Contact</legend>
${field('a05f18', 'Phone', 'phone')}
${field('a05f18-mail', 'Mail', 'mail', 'type="email"')}
</fieldset>`;

const example: Example = {
  featureId: 'FORM-A05-F18',
  title: 'Group errors',
  description:
    'A rule of a group speaks at its fieldset, or at the member named by errorTarget. Its summary link focuses the first field of the group.',
  expectedBehavior:
    'Save with no address shows the message at the group or at Mail.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'target',
      label: 'target',
      type: 'select',
      default: 'group',
      options: [
        { value: 'group', label: 'group' },
        { value: 'mail', label: 'mail' },
      ],
    },
  ],
  sources: demoSources(
    fields,
    "form.groups = { contact: { errorTarget: 'mail', validators: [(values) => (values.phone || values.mail ? null : 'Give a phone or a mail.')] } };",
  ),
  async render(target, values) {
    await renderFormDemo(target, {
      fields: `${fields}\n${ACTIONS}`,
      properties: {
        errorSummary: true,
        groups: {
          contact: {
            ...(values['target'] === 'mail' && { errorTarget: 'mail' }),
            validators: [
              (given) => {
                const { phone, mail } = given as Record<string, string>;
                return phone || mail ? null : 'Give a phone or a mail.';
              },
            ],
          },
        },
      },
      panel: (form) => form.getErrors(),
    });
  },
};

export default example;
