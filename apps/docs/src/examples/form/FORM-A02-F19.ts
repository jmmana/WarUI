import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a02f19-id', 'Id', 'id')}
${field('a02f19-created', 'Created at', 'createdAt', 'required')}
${field('a02f19-name', 'Name', 'name')}
<div><button type="submit">Submit</button></div>`;

const OPTIONS = [
  ['disabled', 'Disable createdAt', true],
  ['submitDisabled', 'submitDisabled', false],
  ['validateDisabled', 'validateDisabled', false],
] as const;

const example: Example = {
  featureId: 'FORM-A02-F19',
  title: 'Disabled and read-only fields',
  description:
    'fields[path].disabled sets the native attribute: the value is kept, but not sent or checked unless submitDisabled or validateDisabled. readOnly values are sent and never changed by the user. A disabled fieldset counts too; custom components get disabled from the controller and must block editing.',
  expectedBehavior:
    'The payload leaves out the disabled field until submitDisabled is on.',
  element: 'war-form',
  status: 'stable',
  controls: OPTIONS.map(([name, label, value]) => ({
    name,
    label,
    type: 'checkbox' as const,
    default: value,
  })),
  sources: demoSources(
    fields,
    'form.fields = { id: { readOnly: true }, createdAt: { disabled: true } };\nform.submitDisabled = false;',
  ),
  async render(target, values) {
    const isOn = (name: string, start: boolean) =>
      (values[name] ?? start) === true;
    let sent: unknown;
    await renderFormDemo(target, {
      fields,
      properties: {
        initialValues: { id: '42', createdAt: '', name: 'Ada' },
        fields: {
          id: { readOnly: true },
          createdAt: { disabled: isOn('disabled', true) },
        },
        submitDisabled: isOn('submitDisabled', false),
        validateDisabled: isOn('validateDisabled', false),
      },
      actions: {
        'Toggle disabled': (form) => {
          form.fields = {
            ...form.fields,
            createdAt: { disabled: !form.fields?.['createdAt']?.disabled },
          };
        },
      },
      panel: (form) => ({ sent, errors: form.getErrors() }),
      setup: (form) =>
        form.addEventListener('war-form-submit', (event) => {
          sent = (event as CustomEvent<{ values: unknown }>).detail.values;
          target.querySelector('pre')!.textContent = JSON.stringify(
            { sent, errors: form.getErrors() },
            null,
            2,
          );
        }),
    });
  },
};

export default example;
