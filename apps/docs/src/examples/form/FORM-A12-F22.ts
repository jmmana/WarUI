import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a12f22-name', 'Name', 'user.name', 'value="Ana" required')}
${field('a12f22-city', 'City', 'user.city', 'value="Quito"')}
<button type="submit">Send</button>`;

const example: Example = {
  featureId: 'FORM-A12-F22',
  title: 'Native submission',
  description:
    'With no `onSubmit`, or with `nativeSubmit`, the browser posts the page\'s `<form>` after the checks pass, with its own `action`, `method` and `enctype`. `nameSerialization="bracket"` posts `user.name` as `user[name]`.',
  expectedBehavior:
    'Send lists what the browser would post. An empty name is stopped by the checks.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'brackets',
      label: 'Bracket names',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: demoSources(
    fields,
    'form.nameSerialization = \'bracket\';\n// <form action="/profile" method="post"> inside war-form',
  ),
  async render(target, values) {
    let posted: [string, unknown][] = [];
    await renderFormDemo(target, {
      fields,
      properties: {
        nameSerialization: values['brackets'] === false ? 'dot' : 'bracket',
      },
      // The demo sends nothing: it reads what would go.
      setup: (form) =>
        form.addEventListener('war-form-submit', () => {
          posted = [...new FormData(form.formElement!)];
          target.querySelector('pre')!.textContent = JSON.stringify(
            { posted },
            null,
            2,
          );
        }),
      panel: () => ({ posted }),
    });
  },
};

export default example;
