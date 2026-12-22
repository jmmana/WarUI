import type { Example } from '../../lib/examples.js';
import { ACTIONS, formSources, renderForm } from '../../lib/form-example.js';

const fields = `<div><label for="a04f02-title">Title</label><input id="a04f02-title" name="title" /></div>
<div><label for="a04f02-seats">Seats</label><input id="a04f02-seats" name="seats" inputmode="numeric" /></div>
${ACTIONS}`;

const schema = {
  type: 'object',
  required: ['title', 'seats'],
  properties: {
    title: { type: 'string', minLength: 3 },
    seats: { type: 'integer', minimum: 1, maximum: 50 },
  },
};

const example: Example = {
  featureId: 'FORM-A04-F02',
  title: 'JSON Schema',
  description:
    'A plain JSON Schema object in schema validates the form; its adapter downloads only when used.',
  expectedBehavior:
    'Saving empty or short values shows the messages of the schema keywords.',
  element: 'war-form',
  status: 'stable',
  controls: [],
  sources: formSources('', fields, "form.schema = {\n  type: 'object',\n  required: ['title', 'seats'],\n  properties: {\n    title: { type: 'string', minLength: 3 },\n    seats: { type: 'integer', minimum: 1, maximum: 50 },\n  },\n};"),
  async render(target, values) {
    void values;
    await renderForm(target, {
      fields,
      properties: { schema },
    });
  },
};

export default example;
