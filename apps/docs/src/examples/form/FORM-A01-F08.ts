import type { Example } from '../../lib/examples.js';
import { demoSources, field, renderFormDemo } from '../../lib/form-model-example.js';

const fields = `${field('a01f08-name', 'Name', 'name', 'required')}
${field('a01f08-city', 'City', 'city')}
<button type="submit">Save</button>`;

/** A native modal dialog traps the focus and gives it back when it closes. */
function confirmDiscard(host: HTMLElement, confirmed: () => void): void {
  const dialog = document.createElement('dialog');
  dialog.setAttribute('role', 'alertdialog');
  dialog.setAttribute('aria-label', 'Discard your changes?');
  dialog.innerHTML =
    '<p>Discard your changes?</p><form method="dialog"><button value="keep" autofocus>Keep editing</button> <button value="discard">Discard</button></form>';
  dialog.addEventListener('close', () => {
    if (dialog.returnValue === 'discard') confirmed();
    dialog.remove();
  });
  host.append(dialog);
  dialog.showModal();
}

const example: Example = {
  featureId: 'FORM-A01-F08',
  title: 'Full form reset',
  description: 'reset() restores the initial values and clears dirty, touched, messages and submitCount.',
  expectedBehavior:
    'Reset restores every value and flag; with confirmation on and a dirty form, a dialog asks first and focus returns to Reset.',
  element: 'war-form',
  status: 'stable',
  controls: [{ name: 'confirm', label: 'Confirm before discarding', type: 'checkbox', default: true }],
  sources: demoSources(
    fields,
    "form.onReset = (values) => console.log('reset to', values);\nawait form.reset();",
  ),
  async render(target, values) {
    await renderFormDemo(target, {
      fields,
      properties: {
        initialValues: { name: 'Ada', city: 'London' },
        submitHandler: (sent) => sent,
      },
      actions: {
        Reset: (form, say) => {
          const reset = () => void form.reset().then(() => say('The form was reset'));
          if (values['confirm'] !== false && form.isDirty) confirmDiscard(target, reset);
          else reset();
        },
      },
      panel: ({ formState: state }) => ({
        values: state.values,
        isDirty: state.isDirty,
        isTouched: state.isTouched,
        submitCount: state.submitCount,
      }),
    });
  },
};

export default example;
