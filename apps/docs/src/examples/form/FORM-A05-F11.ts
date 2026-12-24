import type { Example } from '../../lib/examples.js';
import { ACTIONS } from '../../lib/form-example.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a05f11', 'Name', 'name')}
${field('a05f11-mail', 'Mail', 'mail', 'type="email"')}`;
const rules = { rules: { required: true } };

const example: Example = {
  featureId: 'FORM-A05-F11',
  title: 'What a screen reader hears',
  description:
    'liveAnnouncements sets enabled, politeness and debounceMs. announce(text) speaks through the same region.',
  expectedBehavior:
    'Say saved reads Saved; with the errors turned off a stopped submit says nothing.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'errors',
      label: 'Errors read',
      type: 'select',
      default: 'read',
      options: [
        { value: 'read', label: 'read' },
        { value: 'quiet', label: 'quiet' },
      ],
    },
  ],
  sources: demoSources(
    fields,
    "form.liveAnnouncements = { politeness: 'polite', debounceMs: 300 };\nform.announce('Saved');",
  ),
  async render(target, values) {
    await renderFormDemo(target, {
      fields: `${fields}\n${ACTIONS}`,
      properties: {
        liveAnnouncements: { enabled: values['errors'] !== 'quiet' },
        fields: { name: rules, mail: rules },
      },
      panel: (form) => form.getErrors(),
      actions: { 'Say saved': (form) => form.announce('Saved') },
    });
  },
};

export default example;
