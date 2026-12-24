import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a12f09-name', 'Name', 'name')}
${field('a12f09-city', 'City', 'city')}
<label for="a12f09-note">Message (Ctrl or Cmd + Enter sends with the modifier policy)</label>
<textarea id="a12f09-note" name="note"></textarea>
<button type="submit">Send message</button>`;

const POLICIES = ['native', 'never', 'lastField', 'modifier'] as const;

const example: Example = {
  featureId: 'FORM-A12-F09',
  title: 'Enter key submission policy',
  description:
    '`enterKeySubmit` says what Enter does in a field: `native`, `never`, `lastField` or `modifier` (Ctrl or Cmd). `enterAdvancesFocus` moves to the next field instead. Textareas, buttons, open lists and `isEnterSubmitExempt` widgets keep their Enter, and an input method never sends.',
  expectedBehavior:
    'With `lastField`, Enter in Name does not send; Enter in the last field does. Enter in the message adds a line.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'policy',
      label: 'enterKeySubmit',
      type: 'select',
      options: POLICIES.map((value) => ({ label: value, value })),
      default: 'lastField',
    },
    {
      name: 'advance',
      label: 'enterAdvancesFocus',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: demoSources(
    fields,
    "form.enterKeySubmit = 'lastField';\nform.enterAdvancesFocus = true;",
  ),
  async render(target, values) {
    let calls = 0;
    await renderFormDemo(target, {
      fields,
      properties: {
        enterKeySubmit: (values['policy'] ??
          'lastField') as (typeof POLICIES)[number],
        enterAdvancesFocus: values['advance'] !== false,
        onSubmit: () => void (calls += 1),
      },
      panel: () => ({ calls }),
    });
  },
};

export default example;
