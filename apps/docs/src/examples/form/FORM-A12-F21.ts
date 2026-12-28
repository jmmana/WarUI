import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';
import { sleep } from '../../lib/form-submit-example.js';

const fields = `${field('a12f21-name', 'Name', 'name', 'value="Ana"')}
<button type="submit" data-intent="slow">Save slowly</button>
<button type="submit" data-intent="fast">Save fast</button>
<button type="submit" data-intent="fail">Save and fail</button>
<button type="button" data-retry>Retry</button>
<ul data-log></ul>`;

const example: Example = {
  featureId: 'FORM-A12-F21',
  title: 'Stale response protection',
  description:
    'Each send gets a higher `context.submissionId` and a `context.idempotencyKey` that a retry of the same values keeps, so a server can tell them apart. With `resultPolicy="latestWins"`, an answer of a send that a newer one has passed changes nothing and only reaches `onStaleResult`. The numbers start again with the page.',
  expectedBehavior:
    'Press Save slowly, then Save fast: under `latestWins` the slow answer is logged as stale and the result stays the fast one.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'policy',
      label: 'resultPolicy',
      type: 'select',
      options: ['latestWins', 'all'].map((value) => ({ label: value, value })),
      default: 'latestWins',
    },
    { name: 'keys', label: 'Show the keys', type: 'checkbox', default: true },
    { name: 'slow', label: 'Slow send (ms)', type: 'number', default: 4000 },
  ],
  sources: demoSources(
    fields,
    "form.duplicateSubmitStrategy = 'allow';\nform.resultPolicy = 'latestWins';\nform.onSubmit = (values, { idempotencyKey }) => save(values, idempotencyKey);",
  ),
  async render(target, values) {
    // A list of its own: a stale answer changes no state, and is not announced.
    const addLine = (text: string) => {
      const line = target.ownerDocument.createElement('li');
      line.textContent = text;
      target.querySelector('[data-log]')!.append(line);
    };
    await renderFormDemo(target, {
      fields,
      properties: {
        duplicateSubmitStrategy: 'allow',
        afterSuccess: 'keep',
        resultPolicy: values['policy'] === 'all' ? 'all' : 'latestWins',
        onSubmit: async (_payload, context) => {
          const { intent, submissionId, idempotencyKey } = context;
          const key = values['keys'] === false ? '' : ` ${idempotencyKey}`;
          addLine(`send ${submissionId} ${intent}${key}`);
          await sleep(intent === 'slow' ? Number(values['slow'] ?? 4000) : 100);
          if (intent === 'fail') throw new Error('Server unavailable');
          return `${intent} saved`;
        },
        onStaleResult: ({ submissionId }) => {
          addLine(`stale ${submissionId}`);
        },
      },
      panel: (form) => ({
        submitStatus: form.formState.submitStatus,
        submitResult: form.formState.submitResult,
      }),
    });
    target.querySelector('[data-retry]')?.addEventListener('click', () => {
      void target.querySelector('war-form')?.retrySubmit?.();
    });
  },
};

export default example;
