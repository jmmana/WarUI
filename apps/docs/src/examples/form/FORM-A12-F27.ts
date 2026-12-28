import type { WarForm } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import {
  createElement,
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a12f27-user', 'User', 'user', 'value="ana"')}
${field('a12f27-pass', 'Password', 'password', 'type="password" value="secret"')}
${field('a12f27-note', 'Note', 'note', 'value="  hello  "')}
<button type="submit">Sign in</button>`;

/** Saves the history as a file, with no request to any server. */
const handleExport = (form: WarForm) => {
  const text = JSON.stringify(form.getSubmissionHistory?.() ?? [], null, 2);
  const link = form.ownerDocument.createElement('a');
  link.href = URL.createObjectURL(
    new Blob([text], { type: 'application/json' }),
  );
  link.download = 'submission-history.json';
  link.click();
  URL.revokeObjectURL(link.href);
  form.dataset['exported'] = text;
};

const example: Example = {
  featureId: 'FORM-A12-F27',
  title: 'Submission history',
  description:
    'With `devtools`, `getSubmissionHistory()` keeps the last 20 sends (or `limit`): times, states, attempts, values before and after the transforms and the error. Passwords and fields with `redact` are masked, files are told by name, size and type, and nothing leaves the page. `devtools.renderHistory()` from `form-devtools` draws the list.',
  expectedBehavior:
    'Change the note and sign in, then open the entry: the sent values are trimmed, only what changed, and the password reads [redacted].',
  element: 'war-form',
  status: 'stable',
  controls: [
    { name: 'panel', label: 'Inspector', type: 'checkbox', default: true },
    { name: 'limit', label: 'History length', type: 'number', default: 20 },
    {
      name: 'fails',
      label: 'The first try fails',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: demoSources(
    fields,
    "import { devtools } from '@warlockcode/warui/components/form/form-devtools';\nform.devtools = { limit: 20 };\ndevtools.renderHistory(form, panel);",
  ),
  async render(target, values) {
    const { devtools } =
      await import('@warlockcode/warui/components/form/form-devtools');
    let calls = 0;
    const form = await renderFormDemo(target, {
      fields,
      properties: {
        afterSuccess: 'keep',
        devtools: { limit: Number(values['limit'] ?? 20) },
        submitMode: 'dirty',
        alwaysInclude: ['password'],
        transformPipeline: [
          (all: Record<string, unknown>) =>
            'note' in all ? { ...all, note: String(all['note']).trim() } : all,
        ],
        retryPolicy: { maxAttempts: 2, baseDelay: 100 },
        shouldRetry: () => true,
        onSubmit: () => {
          if (values['fails'] === true && calls++ === 0)
            throw new Error('Wrong password');
        },
      },
      actions: { 'Export history as JSON': handleExport },
      panel: (element) => ({
        sends: element.getSubmissionHistory?.().length ?? 0,
      }),
    });
    if (values['panel'] === false) return;
    const box = createElement(target, 'div', {});
    target.append(box);
    devtools.renderHistory(form, box);
  },
};

export default example;
