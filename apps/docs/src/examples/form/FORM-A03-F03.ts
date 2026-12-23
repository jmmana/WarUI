import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const PRESETS: Record<string, [string, string]> = {
  'postal code': ['^\\d{5}$', '5 digits'],
  'hex color': ['#[0-9a-fA-F]{6}', '# and 6 hex digits'],
  username: ['[a-z][a-z0-9_]{2,15}', '3 to 16 small letters, digits or _'],
};

const example: Example = {
  featureId: 'FORM-A03-F03',
  title: 'Pattern rule',
  description:
    "rules.pattern takes a regex, or { regex, description, fullMatch }. The description makes the message and stays as a hint. fullMatch (default) checks the whole value, g and y flags are ignored, and an empty value is skipped. A very slow expression is the developer's to avoid.",
  expectedBehavior:
    'Text that does not match shows a message built from the description. A broken expression is reported in the panel, not on the field.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'preset',
      label: 'Preset',
      type: 'select',
      default: 'postal code',
      options: [
        { value: 'postal code', label: 'postal code' },
        { value: 'hex color', label: 'hex color' },
        { value: 'username', label: 'username' },
      ],
    },
    {
      name: 'regex',
      label: 'Regex (empty uses the preset)',
      type: 'text',
      default: '',
    },
    {
      name: 'description',
      label: 'Description (empty uses the preset)',
      type: 'text',
      default: '',
    },
    { name: 'full', label: 'fullMatch', type: 'checkbox', default: true },
  ],
  sources: demoSources(
    field('a03f03', 'Postal code', 'code'),
    "form.fields = { code: { rules: { pattern: { regex: /^\\d{5}$/, description: '5 digits' } } } };",
  ),
  async render(target, values) {
    const preset = PRESETS[String(values['preset'] ?? 'postal code')]!;
    const regex = String(values['regex'] || preset[0]);
    const description = String(values['description'] || preset[1]);
    let problem: string | undefined;
    try {
      new RegExp(regex, 'u');
    } catch (error) {
      problem = `Configuration error: ${(error as Error).message}`;
    }
    await renderFormDemo(target, {
      fields: `${field('a03f03', description, 'code')}\n<button type="submit">Send</button>`,
      properties: {
        validateOn: 'change',
        fields: problem
          ? {}
          : {
              code: {
                rules: {
                  pattern: {
                    regex,
                    description,
                    fullMatch: values['full'] !== false,
                  },
                },
              },
            },
      },
      panel: (form) => ({ problem, errors: form.getErrors() }),
    });
  },
};

export default example;
