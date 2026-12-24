import type { WarForm } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

/** Each mode: when it checks a field and when its messages show. */
const MODES: Record<string, readonly [string, string]> = {
  eager: ['on each change', 'at once'],
  lazy: ['on blur', 'at once'],
  onTouched: ['on blur, then on change', 'at once'],
  afterSubmit: ['on each change', 'from the first submit'],
  lazyThenEager: ['on blur; on change once it was wrong', 'at once'],
};

const names = ['name', 'city', 'phone', 'code'];

const fields = `${names
  .map((name) => field(`a03f11-${name}`, name, name, 'required'))
  .join('\n')}
<table><caption>Validation modes</caption>
<tr><th scope="col">Mode</th><th scope="col">Checks</th><th scope="col">Shows</th></tr>
${Object.entries(MODES)
  .map(
    ([mode, [checks, shows]]) =>
      `<tr><th scope="row">${mode}</th><td>${checks}</td><td>${shows}</td></tr>`,
  )
  .join('\n')}
</table>`;

const example: Example = {
  featureId: 'FORM-A03-F11',
  title: 'Validation modes',
  description:
    'validationMode says when a field is checked and when its message shows. fields[path].validateOn wins over it. form.submitCount counts the submits since the last reset, and getFieldState(path).showErrors says whether a message is on screen.',
  expectedBehavior:
    'In afterSubmit nothing shows before the first submit, though form.valid is already false. Reset starts the mode again.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'mode',
      label: 'validationMode',
      type: 'select',
      default: 'afterSubmit',
      options: Object.keys(MODES).map((value) => ({ value, label: value })),
    },
  ],
  sources: demoSources(
    fields,
    "form.validationMode = 'afterSubmit';\nform.submitCount; // 0 until a submit",
  ),
  async render(target, values) {
    const mode = String(values['mode'] ?? 'afterSubmit');
    await renderFormDemo(target, {
      fields: `${fields}\n<button type="submit">Send</button>`,
      properties: { validationMode: mode as WarForm['validationMode'] },
      actions: { 'Reset submitCount': (form) => form.reset() },
      panel: (form) => ({
        submitCount: form.submitCount,
        valid: form.valid,
        errors: form.getErrors(),
      }),
    });
  },
};

export default example;
