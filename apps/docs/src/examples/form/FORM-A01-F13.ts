import type { Example } from '../../lib/examples.js';
import { demoSources, field, renderFormDemo } from '../../lib/form-model-example.js';

const fields = `${field('a01f13-plan', 'Plan', 'plan')}
${field('a01f13-price', 'Price', 'price', 'type="number"')}
<ul data-snapshots aria-label="Snapshots"></ul>`;

const example: Example = {
  featureId: 'FORM-A01-F13',
  title: 'Snapshot and restore',
  description:
    'snapshot() keeps values, dirty, touched and list keys in an opaque token; restore(token) brings them back.',
  expectedBehavior:
    'Each snapshot adds a timed entry; restoring brings values and flags back, or values only.',
  element: 'war-form',
  status: 'stable',
  controls: [{ name: 'valuesOnly', label: 'Restore values only', type: 'checkbox', default: false }],
  sources: demoSources(
    fields,
    "form.onRestore = (values) => console.log(values);\nconst before = form.snapshot();\nform.restore(before, { valuesOnly: false });",
  ),
  async render(target, values) {
    await renderFormDemo(target, {
      fields,
      properties: { initialValues: { plan: 'Basic', price: 10 } },
      actions: {
        'Take snapshot': (form, say) => {
          const token = form.snapshot();
          if (!token) return;
          const item = document.createElement('li');
          const button = document.createElement('button');
          button.type = 'button';
          const time = new Date(token.createdAt).toLocaleTimeString();
          button.textContent = `Restore snapshot taken at ${time}`;
          button.addEventListener('click', () => {
            form.restore(token, { valuesOnly: values['valuesOnly'] === true });
            say(`Restored the snapshot taken at ${time}`);
          });
          item.append(button);
          form.querySelector('[data-snapshots]')!.append(item);
        },
      },
      panel: (form) => ({
        values: form.formState.values,
        dirtyFields: form.dirtyFields,
        touchedFields: form.touchedFields,
      }),
    });
  },
};

export default example;
