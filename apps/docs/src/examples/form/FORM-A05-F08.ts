import type { Example } from '../../lib/examples.js';
import { ACTIONS, formSources, renderForm } from '../../lib/form-example.js';

const fields = `<div><label for="a05f08-name">Name</label><input id="a05f08-name" name="name" required /></div>
<div><label for="a05f08-email">Email</label><input id="a05f08-email" name="email" type="email" required /></div>
${ACTIONS}`;

const example: Example = {
  featureId: 'FORM-A05-F08',
  title: 'Error summary with links',
  description:
    'error-summary lists every problem above the fields; each entry is a link that focuses its field.',
  expectedBehavior:
    'Saving the empty form shows the summary, focuses it and announces the count.',
  element: 'war-form',
  status: 'stable',
  controls: [],
  sources: formSources(' error-summary error-focus="summary"', fields, ''),
  async render(target, values) {
    void values;
    await renderForm(target, {
      fields,
      attributes: { 'error-summary': '', 'error-focus': 'summary' },
    });
  },
};

export default example;
