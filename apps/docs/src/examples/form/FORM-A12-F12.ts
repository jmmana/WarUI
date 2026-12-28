import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';
import { sleep } from '../../lib/form-submit-example.js';

const fields = `${field('a12f12-title', 'Title', 'title')}
${field('a12f12-body', 'Body', 'body')}
<button type="submit" data-intent="draft" name="action" value="save">Save draft</button>
<button type="submit" data-intent="publish" name="action" value="release">Publish</button>`;

const example: Example = {
  featureId: 'FORM-A12-F12',
  title: 'Several submit buttons',
  description:
    'The handler reads `context.intent` (from `data-intent`, `name="intent"` or `submit(intent)`) and `context.submitter`. `validateForIntent` skips the checks for some intents. Enter uses the first button, as the browser does.',
  expectedBehavior:
    'Save draft sends with an empty body. Publish is stopped until the body is written.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'skip',
      label: 'Draft skips validation',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'info',
      label: 'Show submitter info',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'own',
      label: 'pendingOnSubmitterOnly',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'latency',
      label: 'Server latency (seconds)',
      type: 'number',
      default: 1,
      min: 0,
      max: 5,
    },
  ],
  sources: demoSources(
    fields,
    "form.validateForIntent = (intent) => intent !== 'draft';\nform.onSubmit = (values, { intent, submitter }) => save(values, intent);",
  ),
  async render(target, values) {
    let last: unknown = null;
    const latency = Number(values['latency'] ?? 1) * 1000;
    await renderFormDemo(target, {
      fields,
      properties: {
        fields: { body: { rules: { required: true } } },
        validateForIntent: (intent) =>
          values['skip'] === false || intent !== 'draft',
        pendingOnSubmitterOnly: values['own'] !== false,
        onSubmit: async (_sent, { intent, submitter }) => {
          const button = submitter as HTMLButtonElement | undefined;
          last = {
            intent,
            button: button?.textContent,
            ...(values['info'] !== false && {
              name: button?.name,
              value: button?.value,
            }),
          };
          await sleep(latency);
        },
      },
      actions: { 'Publish from code': (form) => form.submit('publish') },
      panel: () => ({ submitted: last }),
    });
  },
};

export default example;
