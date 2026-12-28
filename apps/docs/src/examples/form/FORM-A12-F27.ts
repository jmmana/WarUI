import type { Example } from '../../lib/examples.js';
import {
  createElement,
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a12f27-user', 'User', 'user', 'value="ana"')}
${field('a12f27-pass', 'Password', 'password', 'type="password" value="secret"')}
<button type="submit">Sign in</button>`;

const example: Example = {
  featureId: 'FORM-A12-F27',
  title: 'Submission history',
  description:
    'With `devtools`, `getSubmissionHistory()` keeps the last 20 sends (or `limit`): times, states, attempts, values before and after the transforms and the error. Passwords and fields with `redact` are masked, files are told by name, size and type, and nothing leaves the page. `devtools.renderHistory()` from `form-devtools` draws the list.',
  expectedBehavior:
    'Sign in, then open the entry. The password reads [redacted].',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'fails',
      label: 'The sign in fails',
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
    const form = await renderFormDemo(target, {
      fields,
      properties: {
        afterSuccess: 'keep',
        devtools: true,
        onSubmit: () => {
          if (values['fails'] === true) throw new Error('Wrong password');
        },
      },
      panel: (element) => ({
        sends: element.getSubmissionHistory?.().length ?? 0,
      }),
    });
    const box = createElement(target, 'div', {});
    target.append(box);
    devtools.renderHistory(form, box);
  },
};

export default example;
