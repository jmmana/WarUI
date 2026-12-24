import type { Example } from '../../lib/examples.js';
import { ACTIONS } from '../../lib/form-example.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a05f10', 'Name', 'name')}
${field('a05f10-mail', 'Mail', 'mail', 'type="email"')}`;
const rules = { rules: { required: true } };

const example: Example = {
  featureId: 'FORM-A05-F10',
  title: 'Focus after a stopped submit',
  description:
    'A stopped submit focuses the first invalid field that can take it, in page order (focusOrder) or the summary (errorFocus). preventDefault() on war-form-invalid leaves the focus alone.',
  expectedBehavior:
    'Save focuses Name; with Cancel the focus stays on the button.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'focus',
      label: 'Focus move',
      type: 'select',
      default: 'move',
      options: [
        { value: 'move', label: 'move' },
        { value: 'cancel', label: 'cancel' },
      ],
    },
  ],
  sources: demoSources(
    fields,
    "form.addEventListener('war-form-invalid', (event) => event.preventDefault());",
  ),
  async render(target, values) {
    const form = await renderFormDemo(target, {
      fields: `${fields}\n${ACTIONS}`,
      properties: { fields: { name: rules, mail: rules } },
      panel: (element) => element.getErrors(),
    });
    form.addEventListener('war-form-invalid', (event) => {
      if (values['focus'] === 'cancel') event.preventDefault();
    });
  },
};

export default example;
