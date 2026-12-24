import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';
import { getSubmitState, sleep } from '../../lib/form-submit-example.js';

const fields = `${field('a12f05-user', 'User name', 'username', 'value="admin"')}
${field('a12f05-mail', 'Email', 'account.email', 'type="email" value="ana@example.com"')}
${field('a12f05-pass', 'Password', 'password', 'type="password" value="secret-1"')}
<button type="submit">Register</button>`;

const answer =
  '{"username":"Username is taken","account.email":"Already registered","plan":"Plan is closed"}';

const example: Example = {
  featureId: 'FORM-A12-F05',
  title: 'Server errors on their fields',
  description:
    'A handler that answers or throws `{ errors }` shows each message on its field, by path. A key without a field goes where `unmappedErrorPolicy` says. A message leaves when its field changes.',
  expectedBehavior:
    'Sending "admin" shows the messages under their fields, marks them invalid and focuses the first.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'response',
      label: 'Server error response (JSON)',
      type: 'text',
      default: answer,
    },
    {
      name: 'unmapped',
      label: 'Unknown keys to the form',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: demoSources(
    fields,
    "form.unmappedErrorPolicy = 'form-level';\nform.onSubmit = async (values) => {\n  const errors = await register(values);\n  if (errors) return { errors };\n};",
  ),
  async render(target, values) {
    let errors: Record<string, string> = {};
    try {
      errors = JSON.parse(String(values['response'] ?? answer));
    } catch {
      errors = { '': 'The response of the demo is not JSON.' };
    }
    await renderFormDemo(target, {
      fields,
      properties: {
        errorSummary: true,
        unmappedErrorPolicy:
          values['unmapped'] === false ? 'drop' : 'form-level',
        onSubmit: async (sent) => {
          await sleep(50);
          if (sent['username'] === 'admin') return { errors };
          return { created: sent['username'] };
        },
      },
      panel: (element) => ({
        ...getSubmitState(element),
        errors: element.getErrors(),
      }),
    });
  },
};

export default example;
