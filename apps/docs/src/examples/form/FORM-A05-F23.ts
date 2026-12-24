import type { Example } from '../../lib/examples.js';
import { ACTIONS } from '../../lib/form-example.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a05f23', 'Name', 'name', 'required')}`;

const example: Example = {
  featureId: 'FORM-A05-F23',
  title: 'Errors in the page title',
  description:
    'documentTitlePrefix puts the number of errors before the title after a failed submit and takes it off once the form is valid. Off by default.',
  expectedBehavior:
    'Save changes the title once; fixing the field gives it back.',
  element: 'war-form',
  status: 'stable',
  controls: [],
  sources: demoSources(
    fields,
    "form.documentTitlePrefix = { enabled: true, template: '({count}) ' };",
  ),
  async render(target, values) {
    await renderFormDemo(target, {
      fields: `${fields}\n${ACTIONS}`,
      properties: {
        validateOn: 'change',
        documentTitlePrefix: { enabled: true, template: '({count}) ' },
      },
      panel: () => ({ title: target.ownerDocument.title }),
    });
  },
};

export default example;
