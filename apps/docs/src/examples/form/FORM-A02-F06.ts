import { escapePathSegment } from '@warlockcode/warui/components/form/form-path';
import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = field('a02f06-flags', 'Feature flags', 'feature\\.flags');

const example: Example = {
  featureId: 'FORM-A02-F06',
  title: 'Keys with dots and brackets',
  description:
    'A backslash makes a dot or a bracket part of the key; an array of keys needs no escaping. escapePathSegment() writes the escaped form, and pathEscapeChar adds a second escape character.',
  expectedBehavior:
    'The values show one key feature.flags, not nested objects; the button shows the escaped form of any key.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'form',
      label: 'Binding form',
      type: 'select',
      default: 'string',
      options: [
        { value: 'string', label: 'escaped string' },
        { value: 'array', label: 'segment array' },
      ],
    },
    { name: 'key', label: 'Key to escape', type: 'text', default: 'a.b[0]' },
  ],
  sources: demoSources(
    fields,
    "form.setValue(['feature.flags'], 'on'); // one key\nescapePathSegment('feature.flags'); // 'feature\\\\.flags'",
  ),
  async render(target, values) {
    const key = () => String(values['key'] ?? 'a.b[0]');
    await renderFormDemo(target, {
      fields,
      actions: {
        'Set from code': (form) =>
          form.setValue(
            values['form'] === 'array' ? ['feature.flags'] : 'feature\\.flags',
            'from code',
          ),
        Escape: (_form, say) => say(escapePathSegment(key())),
      },
      panel: (form) => form.getValues(),
    });
  },
};

export default example;
