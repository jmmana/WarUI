import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a05f05', 'Nick name', 'nick')}`;

const example: Example = {
  featureId: 'FORM-A05-F05',
  title: 'Message templates',
  description:
    'messages take {label}, {value}, {actualLength} and the settings of the rule such as {min}. Doubled braces are kept as one; values are written as text, never as HTML.',
  expectedBehavior:
    'The message names the field by its label and counts what was typed.',
  element: 'war-form',
  status: 'stable',
  controls: [],
  sources: demoSources(
    fields,
    "form.messages = { minLength: '{label}: {actualLength} of {min} characters' };",
  ),
  async render(target, values) {
    await renderFormDemo(target, {
      fields,
      properties: {
        validateOn: 'change',
        messages: {
          minLength: '{label}: {actualLength} of {min} characters {{min}}',
        },
        fields: { nick: { rules: { minLength: 3 } } },
      },
      panel: (form) => form.getErrors(),
    });
  },
};

export default example;
