import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';
import { sleep } from '../../lib/form-submit-example.js';

const fields = `${field('a12f07-name', 'Name', 'name', 'value="Ana"')}
<button type="submit">Save settings</button>`;

const example: Example = {
  featureId: 'FORM-A12-F07',
  title: 'Submit button availability',
  description:
    '`submitBlockedWhen` blocks the submit buttons while `pending`, `invalid` or `pristine`. By default they get `aria-disabled` and a description with the reason, so they stay focusable; `disableMode="native"` disables them. `submitBlockedReason` says which reason wins.',
  expectedBehavior:
    'Before any change, pressing Save does nothing and the reason is "No changes to save". Change the name and it saves.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'native',
      label: 'disableMode native',
      type: 'checkbox',
      default: false,
    },
    { name: 'latency', label: 'Latency (ms)', type: 'number', default: 1000 },
  ],
  sources: demoSources(
    fields,
    "form.submitBlockedWhen = ['pristine', 'invalid', 'pending'];\nform.onSubmit = (values) => save(values);",
  ),
  async render(target, values) {
    let calls = 0;
    await renderFormDemo(target, {
      fields,
      properties: {
        submitBlockedWhen: ['pristine', 'invalid', 'pending'],
        disableMode: values['native'] === true ? 'native' : 'aria',
        onSubmit: async () => {
          calls += 1;
          await sleep(Number(values['latency'] ?? 1000));
        },
      },
      panel: (form) => ({ reason: form.submitBlockedReason ?? null, calls }),
    });
  },
};

export default example;
