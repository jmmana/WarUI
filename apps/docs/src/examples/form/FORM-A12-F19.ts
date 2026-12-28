import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';
import { sleep } from '../../lib/form-submit-example.js';

const fields = `${field('a12f19-name', 'Name', 'name', 'value="Ana"')}
${field('a12f19-nick', 'Nickname', 'nick', 'value="an"')}
<button type="submit">Save</button>`;

const modes = ['keep', 'reset', 'clear', 'reinitialize'] as const;

const example: Example = {
  featureId: 'FORM-A12-F19',
  title: 'Reset and reinitialize after success',
  description:
    '`afterSuccess` says what a saved form shows: `keep` makes what was sent the new start and keeps later edits, `reset` goes back, `clear` empties, `reinitialize` takes the answer (or `reinitializeFrom(result)`). Without it nothing changes.',
  expectedBehavior:
    'Change the name and save: each mode shows its values, and only the unset one stays dirty.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'mode',
      label: 'afterSuccess',
      type: 'select',
      default: 'reinitialize',
      options: modes.map((value) => ({ value, label: value })),
    },
    {
      name: 'normalize',
      label: 'The server changes what it stores',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: demoSources(
    fields,
    "form.afterSuccess = 'reinitialize';\nform.reinitializeFrom = (result) => result.record;\nform.onSubmit = (values) => save(values);",
  ),
  async render(target, values) {
    const mode = (values['mode'] ?? 'reinitialize') as (typeof modes)[number];
    await renderFormDemo(target, {
      fields,
      properties: {
        afterSuccess: mode,
        // The server answers the name as it stored it.
        onSubmit: async (sent) => {
          await sleep(50);
          const name = String(sent['name']);
          return {
            name: values['normalize'] === false ? name : name.toUpperCase(),
          };
        },
      },
      panel: (form) => ({ values: form.getValues(), isDirty: form.isDirty }),
    });
  },
};

export default example;
