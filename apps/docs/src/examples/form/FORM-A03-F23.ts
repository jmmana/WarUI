import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const names = [
  'First name',
  'Last name',
  'Email',
  'Phone',
  'Street',
  'City',
  'Country',
  'Postcode',
  'Company',
  'Nickname',
];
const ids = names.map((name) => name.toLowerCase().replace(' ', '-'));

const fields = names
  .map((name, at) => field(`a03f23-${ids[at]}`, name, ids[at]!))
  .join('\n');

const example: Example = {
  featureId: 'FORM-A03-F23',
  title: 'A summary of what is wrong',
  description:
    'errorSummary: { enabled, position, includeWarnings } lists the errors in the order of the page and takes focus on an invalid submit; each link focuses its field, its fieldset or the form, opening a closed section, and war-form-summary-link lets the page show a hidden tab first. <war-form-error-summary for="id"> puts the list elsewhere and form.summary reads it. To test with a screen reader: submit, hear the heading with the number of problems, walk the list, activate a link and hear the field with its message.',
  expectedBehavior:
    'An invalid submit focuses the list; fixing a field takes its line out.',
  element: 'war-form',
  status: 'stable',
  controls: [
    { name: 'enabled', label: 'summary', type: 'checkbox', default: true },
    {
      name: 'position',
      label: 'position',
      type: 'select',
      default: 'top',
      options: ['top', 'bottom'].map((value) => ({ value, label: value })),
    },
    {
      name: 'warnings',
      label: 'includeWarnings',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: demoSources(
    fields,
    "form.errorSummary = { enabled: true, position: 'top', includeWarnings: false };",
  ),
  async render(target, values) {
    await renderFormDemo(target, {
      fields: `${fields}\n<button type="submit">Send</button>`,
      properties: {
        errorSummary: {
          enabled: values['enabled'] !== false,
          position: String(values['position'] ?? 'top') as 'top',
          includeWarnings: values['warnings'] === true,
        },
        fields: {
          'first-name': { rules: { required: true } },
          email: { rules: { required: true, email: true } },
          city: { rules: { required: true } },
          nickname: {
            rules: {
              required: { severity: 'warning', message: 'A nickname helps.' },
            },
          },
        },
      },
      panel: (element) => ({
        summary: element.summary?.map(
          (item) => `${item.path}: ${item.severity}`,
        ),
      }),
    });
  },
};

export default example;
