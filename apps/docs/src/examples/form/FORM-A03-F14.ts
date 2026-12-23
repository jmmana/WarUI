import type { Example } from '../../lib/examples.js';
import { askServer } from '../../lib/form-async-example.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = field(
  'a03f14',
  'Username (admin and root are taken)',
  'username',
);

const example: Example = {
  featureId: 'FORM-A03-F14',
  title: 'Async validators',
  description:
    'asyncValidators[path] (or fields[path].asyncValidators) get (value, context, signal) and answer later, like the other validators. They run once the other checks pass, unless asyncWhen is "always". getFieldState(path).pending and form.pending say what waits; war-form-async-validation-start and -end name the field.',
  expectedBehavior:
    'A spinner and "Checking…" show during the check, the submit button is busy, and a taken name shows an error.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'latency',
      label: 'latency (ms)',
      type: 'number',
      default: 800,
      min: 0,
      max: 3000,
    },
    {
      name: 'fail',
      label: 'the server fails',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'afterSync',
      label: 'run async only if the other checks pass',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: demoSources(
    fields,
    "form.asyncValidators = {\n  username: async (value, context, signal) => {\n    const answer = await fetch(`/taken?name=${value}`, { signal });\n    return (await answer.json()) ? 'Taken.' : null;\n  },\n};",
  ),
  async render(target, values) {
    const events: string[] = [];
    const form = await renderFormDemo(target, {
      fields: `${fields}\n<button type="submit">Send</button>`,
      properties: {
        validateOn: 'change',
        asyncWhen: values['afterSync'] === false ? 'always' : 'valid',
        fields: { username: { rules: { minLength: 3 } } },
        asyncValidators: {
          username: (value: unknown, _context: unknown, signal: AbortSignal) =>
            askServer(
              value,
              Number(values['latency'] ?? 800),
              signal,
              values['fail'] === true,
            ),
        },
      },
      panel: (element) => ({
        pending: element.pending,
        errors: element.getErrors(),
        events,
      }),
    });
    for (const name of ['start', 'end'])
      form.addEventListener(`war-form-async-validation-${name}`, () => {
        events.push(name);
      });
  },
};

export default example;
