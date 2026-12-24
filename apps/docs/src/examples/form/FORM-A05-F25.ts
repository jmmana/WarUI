import type { Example } from '../../lib/examples.js';
import { ACTIONS } from '../../lib/form-example.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a05f25', 'Name', 'name', 'required')}`;

const example: Example = {
  featureId: 'FORM-A05-F25',
  title: 'How an error looks',
  description:
    'An invalid field has a colour, a ring and the icon of its message. errorAnimation fades or shakes, never for a reader who wants less motion. --war-form-error-color, -size and -ring set the look.',
  expectedBehavior:
    'Save with an empty name shakes the field; forced colors keeps a thick border.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'animation',
      label: 'animation',
      type: 'select',
      default: 'shake',
      options: [
        { value: 'shake', label: 'shake' },
        { value: 'fade', label: 'fade' },
        { value: 'none', label: 'none' },
      ],
    },
  ],
  sources: demoSources(fields, "form.errorAnimation = 'shake';"),
  async render(target, values) {
    await renderFormDemo(target, {
      fields: `${fields}\n${ACTIONS}`,
      properties: {
        errorAnimation: (values['animation'] ?? 'shake') as 'shake',
      },
      panel: (form) => form.getErrors(),
    });
  },
};

export default example;
