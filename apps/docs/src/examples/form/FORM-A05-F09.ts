import type { Example } from '../../lib/examples.js';
import { ACTIONS } from '../../lib/form-example.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a05f09', 'Name', 'name')}
${field('a05f09-mail', 'Mail', 'mail', 'type="email"')}`;
const rules = { rules: { required: true } };

const example: Example = {
  featureId: 'FORM-A05-F09',
  title: 'Links to the fields',
  description:
    'Each line of the summary focuses its field. linkItems false writes text, updateHash puts the id in the address and scrollOffset leaves room above the field.',
  expectedBehavior:
    'A link focuses its input, 80 pixels below the top; reduced motion scrolls at once.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'links',
      label: 'linkItems',
      type: 'select',
      default: 'links',
      options: [
        { value: 'links', label: 'links' },
        { value: 'text', label: 'text' },
      ],
    },
  ],
  sources: demoSources(
    fields,
    "form.errorSummary = { updateHash: false };\nform.scrollOffset = 80;\nform.scrollBehavior = 'smooth';",
  ),
  async render(target, values) {
    await renderFormDemo(target, {
      fields: `${fields}\n${ACTIONS}`,
      properties: {
        errorSummary: { linkItems: values['links'] !== 'text' },
        errorFocus: 'summary',
        scrollOffset: 80,
        scrollBehavior: 'smooth',
        fields: { name: rules, mail: rules },
      },
      panel: (form) => form.getErrors(),
    });
  },
};

export default example;
