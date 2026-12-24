import type { Example } from '../../lib/examples.js';
import { wait } from '../../lib/form-async-example.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a03f26-mail', 'Email', 'email', 'value="ana@example.com"')}
${field('a03f26-zip', 'Zip', 'address.zip', 'value="000"')}`;

const RESPONSE = `{
  "email": "This email is already registered.",
  "address.zip": { "message": "We do not ship there yet.", "severity": "warning" },
  "": "The account was not created."
}`;

const example: Example = {
  featureId: 'FORM-A03-F26',
  title: 'What the server says',
  description:
    'A submit handler may answer { errors }, and setExternalErrors(map) does the same by hand: paths like address.zip, a text or { message, severity }, added to what the rules say. An unknown path goes to the form with a warning in development. externalErrorClearOn, for the form or one field, takes them off on change (default), on the next check (revalidate) or by clearExternalErrors(paths) (manual). A field edited after the values were sent gets no message.',
  expectedBehavior:
    'After Send the messages appear on their fields and focus goes to the first; editing a field takes its message off.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'response',
      label: 'server answer (JSON)',
      type: 'text',
      default: RESPONSE,
    },
    {
      name: 'clear',
      label: 'externalErrorClearOn',
      type: 'select',
      default: 'change',
      options: ['change', 'revalidate', 'manual'].map((value) => ({
        value,
        label: value,
      })),
    },
  ],
  sources: demoSources(
    fields,
    'form.onSubmit = async (values) => {\n  const answer = await send(values);\n  return answer.ok ? answer : { errors: await answer.json() };\n};',
  ),
  async render(target, values) {
    await renderFormDemo(target, {
      fields: `${fields}\n<button type="submit">Send</button>`,
      properties: {
        externalErrorClearOn: String(values['clear'] ?? 'change') as 'change',
        errorSummary: true,
        onSubmit: async () => {
          await wait(200);
          try {
            return {
              errors: JSON.parse(String(values['response'] ?? RESPONSE)),
            };
          } catch {
            return { errors: { '': 'The answer is not JSON.' } };
          }
        },
      },
      actions: {
        clearExternalErrors: (form) => form.clearExternalErrors(),
      },
      panel: (element) => element.getErrors(),
    });
  },
};

export default example;
