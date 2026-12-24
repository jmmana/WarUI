import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a05f20', 'Username', 'username')}
<button type="submit">Send</button>`;

const wait = (time: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, time));

const example: Example = {
  featureId: 'FORM-A05-F20',
  title: 'A check on its way',
  description:
    'asyncValidators run after debounceMs. While they do, the field and its wrapper are aria-busy and pendingMessage is linked to it; an older answer never replaces a newer one. submitWhilePending says what a submit does: wait, block or ignore.',
  expectedBehavior:
    'Type admin: the pending text shows once, then the name is taken. With shuffled answers the latest value still wins.',
  element: 'war-form',
  status: 'stable',
  controls: [
    { name: 'latency', label: 'Latency (ms)', type: 'number', default: 600 },
    {
      name: 'debounce',
      label: 'debounceMs',
      type: 'number',
      default: 200,
    },
    {
      name: 'shuffle',
      label: 'Answers out of order',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'submit',
      label: 'submitWhilePending',
      type: 'select',
      default: 'wait',
      options: [
        { value: 'wait', label: 'wait' },
        { value: 'block', label: 'block' },
        { value: 'ignore', label: 'ignore' },
      ],
    },
  ],
  sources: demoSources(
    fields,
    "form.pendingMessage = 'Checking availability…';\nform.submitWhilePending = 'wait';\nform.fields = { username: { asyncValidators: [isFree] } };",
  ),
  async render(target, values) {
    const latency = Number(values['latency'] ?? 600);
    let calls = 0;
    const isFree = async (value: unknown) => {
      // Every other answer takes three times as long.
      const isSlow = values['shuffle'] === true && ++calls % 2 === 1;
      await wait(isSlow ? latency * 3 : latency);
      return value === 'admin' ? 'Username is taken' : undefined;
    };
    await renderFormDemo(target, {
      fields,
      properties: {
        validateOn: 'change',
        debounceMs: Number(values['debounce'] ?? 200),
        pendingMessage: 'Checking availability…',
        submitWhilePending: (values['submit'] as 'wait') ?? 'wait',
        fields: { username: { asyncValidators: [isFree] } },
      },
      panel: (form) => form.getErrors(),
    });
  },
};

export default example;
