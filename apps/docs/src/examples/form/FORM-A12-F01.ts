import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a12f01-name', 'Name', 'name')}
${field('a12f01-email', 'Email', 'email', 'type="email"')}
<div><label for="a12f01-message">Message</label><textarea id="a12f01-message" name="message"></textarea></div>
<button type="submit">Send message</button>`;

const sample = { name: 'Ana', email: 'ana@example.com', message: 'Hello' };

const example: Example = {
  featureId: 'FORM-A12-F01',
  title: 'Basic submit handler',
  description:
    '`onSubmit` receives the values by field name and the page does not reload. The second argument carries the `submit` event, the form and an abort signal.',
  expectedBehavior:
    'One submit calls onSubmit once and the panel shows the payload. With preventDefaultOnSubmit off the demo says the browser would navigate, and stops it.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'prevent',
      label: 'preventDefaultOnSubmit',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: demoSources(
    fields,
    'form.onSubmit = (values, { event }) => send(values);\nform.preventDefaultOnSubmit = true;',
  ),
  async render(target, values) {
    let payload: unknown = null;
    let calls = 0;
    await renderFormDemo(target, {
      fields,
      properties: {
        preventDefaultOnSubmit: values['prevent'] !== false,
        onSubmit: (sent) => {
          payload = sent;
          calls++;
        },
      },
      actions: {
        'Prefill sample values': (element) => element.setValues(sample),
        'Submit from code': (element) => element.submit(),
        'Clear payload': () => {
          payload = null;
          calls = 0;
        },
      },
      panel: () => ({ calls, 'Last payload': payload }),
      setup: (element, say) => {
        // After war-form has had the event: what the browser would still do.
        element.addEventListener('submit', (event) => {
          if (event.defaultPrevented) return;
          event.preventDefault();
          say('The browser would now send the form and leave the page.');
        });
      },
    });
  },
};

export default example;
