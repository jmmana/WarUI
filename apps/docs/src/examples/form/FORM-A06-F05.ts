import type { Example } from '../../lib/examples.js';
import { ACTIONS, formSources, renderForm } from '../../lib/form-example.js';

const fields = `<div data-war-span="2"><label for="a06f05-street">Street</label><input id="a06f05-street" name="street" /></div>
<div><label for="a06f05-number">Number</label><input id="a06f05-number" name="number" /></div>
<div><label for="a06f05-town">City</label><input id="a06f05-town" name="town" /></div>
<div><label for="a06f05-state">State</label><input id="a06f05-state" name="state" /></div>
<div><label for="a06f05-zip">Postal code</label><input id="a06f05-zip" name="zip" /></div>
<div data-war-span="full"><label for="a06f05-notes">Notes</label><textarea id="a06f05-notes" name="notes"></textarea></div>
${ACTIONS}`;

const example: Example = {
  featureId: 'FORM-A06-F05',
  title: 'Multi-column grid with spans',
  description:
    'columns makes a grid of up to four columns that follows the width of the form; data-war-span widens a field.',
  expectedBehavior:
    'Wide forms show three columns, medium ones two and narrow ones one.',
  element: 'war-form',
  status: 'stable',
  controls: [],
  sources: formSources(' columns="3"', fields, ''),
  async render(target, values) {
    void values;
    await renderForm(target, {
      fields,
      attributes: { 'columns': '3' },
    });
  },
};

export default example;
