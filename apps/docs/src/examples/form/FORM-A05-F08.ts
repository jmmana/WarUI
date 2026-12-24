import type { Example } from '../../lib/examples.js';
import { ACTIONS } from '../../lib/form-example.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a05f08', 'Name', 'name')}
${field('a05f08-mail', 'Mail', 'mail', 'type="email"')}`;
const rules = { rules: { required: true } };

const example: Example = {
  featureId: 'FORM-A05-F08',
  title: 'Error summary',
  description:
    'errorSummary lists the problems in the order of the page. title takes {count}; showOn submit waits for a submit; perField first keeps one line per field.',
  expectedBehavior:
    'Save shows the summary with its own title; it goes away when everything is fixed and the focus moves to a field.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'showOn',
      label: 'showOn',
      type: 'select',
      default: 'submit',
      options: [
        { value: 'submit', label: 'submit' },
        { value: 'always', label: 'always' },
      ],
    },
  ],
  sources: demoSources(
    fields,
    "form.errorSummary = { title: '{count} to fix', showOn: 'submit', perField: 'first' };",
  ),
  async render(target, values) {
    await renderFormDemo(target, {
      fields: `${fields}\n${ACTIONS}`,
      properties: {
        errorSummary: {
          title: '{count} to fix',
          showOn: values['showOn'] === 'always' ? 'always' : 'submit',
          perField: 'first',
        },
        errorFocus: 'summary',
        fields: { name: rules, mail: rules },
      },
      panel: (form) => ({ errorCount: form.formState.errorCount }),
    });
  },
};

export default example;
