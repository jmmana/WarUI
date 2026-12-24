import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const FIELDS = `${field('a03f06-password', 'Password', 'password', 'type="password"')}
${field('a03f06-confirm', 'Confirm password', 'confirm', 'type="password"')}
<button type="reset">Reset form</button>`;

const example: Example = {
  featureId: 'FORM-A03-F06',
  title: 'Match rule',
  description:
    'rules.match names the field to equal, or { field, comparator, reportOnBoth }. It runs again when the other field changes, is quiet while the confirmation is untouched, compares text in NFC and names the other field by its label.',
  expectedBehavior:
    'Different values show a mismatch on Confirm; editing Password to match clears it.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'sensitive',
      label: 'case-sensitive comparison',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'both',
      label: 'report on both fields',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: demoSources(
    FIELDS,
    "form.fields = { confirm: { rules: { match: 'password' } } };",
  ),
  async render(target, values) {
    const isLoose = values['sensitive'] === false;
    await renderFormDemo(target, {
      fields: `${FIELDS}\n<button type="submit">Send</button>`,
      properties: {
        validateOn: 'change',
        fields: {
          confirm: {
            rules: {
              match: {
                field: 'password',
                reportOnBoth: values['both'] === true,
                ...(isLoose && {
                  comparator: (first: unknown, second: unknown) =>
                    String(first).toLowerCase() ===
                    String(second).toLowerCase(),
                }),
              },
            },
          },
        },
      },
      panel: (form) => ({ errors: form.getErrors() }),
    });
  },
};

export default example;
