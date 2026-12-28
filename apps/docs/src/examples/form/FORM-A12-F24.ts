import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';
import { sleep } from '../../lib/form-submit-example.js';

const fields = `${field('a12f24-title', 'Title', 'title', 'value="Report" required')}
<button type="submit">Save</button>`;

const example: Example = {
  featureId: 'FORM-A12-F24',
  title: 'Submit from code, a button outside or the keyboard',
  description:
    '`submitForResult()` sends like a click and answers `{ status, result, error }`; it never rejects, and `idle` says nothing went. `submitShortcut="mod+s"` sends from inside the form, or from the whole page with `submitShortcutScope="global"`, and the button says so with `aria-keyshortcuts`.',
  expectedBehavior:
    'Press Save from code, or Ctrl+S (Cmd+S on a Mac) in the field.',
  element: 'war-form',
  status: 'stable',
  controls: [
    { name: 'shortcut', label: 'Shortcut', type: 'checkbox', default: true },
  ],
  sources: demoSources(
    fields,
    "form.submitShortcut = 'mod+s';\nconst { status, result } = await form.submitForResult();",
  ),
  async render(target, values) {
    let answer: unknown;
    await renderFormDemo(target, {
      fields,
      properties: {
        afterSuccess: 'keep',
        submitShortcut: values['shortcut'] === false ? undefined : 'mod+s',
        onSubmit: async ({ title }) => {
          await sleep(50);
          return `saved ${String(title)}`;
        },
      },
      actions: {
        'Save from code': async (form) => {
          answer = await form.submitForResult();
        },
      },
      panel: (form) => ({ answer, submitCount: form.formState.submitCount }),
    });
  },
};

export default example;
