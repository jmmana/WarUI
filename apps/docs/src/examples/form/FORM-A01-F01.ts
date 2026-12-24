import type { Example } from '../../lib/examples.js';
import { ACTIONS } from '../../lib/form-example.js';
import { demoSources, field, renderFormDemo } from '../../lib/form-model-example.js';

const fields = `${field('a01f01-name', 'Name', 'name')}
${field('a01f01-email', 'Email', 'email', 'type="email"')}
<label><input type="checkbox" name="newsletter" /> Send me the newsletter</label>`;

const PRESETS: Record<string, Record<string, unknown>> = {
  empty: {},
  partial: { name: 'Ada Lovelace' },
  full: { name: 'Ada Lovelace', email: 'ada@example.com', newsletter: true },
};

const example: Example = {
  featureId: 'FORM-A01-F01',
  title: 'Declaring initial values',
  description:
    'initialValues fills the fields by name. A field without one keeps its empty default: empty text, false for a checkbox, null for a number or radios, [] for a list.',
  expectedBehavior:
    'Switching the preset recreates the form and fills the fields. Editing never changes getInitialValues().',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'preset',
      label: 'Initial values',
      type: 'select',
      default: 'full',
      options: Object.keys(PRESETS).map((value) => ({ value, label: value })),
    },
    { name: 'showPanel', label: 'Show initialValues', type: 'checkbox', default: true },
  ],
  sources: demoSources(
    fields,
    "const user = { name: 'Ada Lovelace', email: 'ada@example.com', newsletter: true };\nform.initialValues = user;\nform.getInitialValues(); // a copy, unchanged by edits",
  ),
  async render(target, values) {
    const preset = PRESETS[String(values['preset'] ?? 'full')];
    await renderFormDemo(target, {
      fields: `${fields}${ACTIONS}`,
      properties: { initialValues: structuredClone(preset) },
      panel: (form) => (values['showPanel'] === false ? 'hidden' : form.getInitialValues()),
    });
  },
};

export default example;
