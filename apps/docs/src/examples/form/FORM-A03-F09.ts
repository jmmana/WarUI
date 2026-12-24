import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const FIELDS = `${field('a03f09-name', 'Name', 'name')}
${field('a03f09-city', 'City', 'city')}
${field('a03f09-code', 'Code', 'code')}
<button type="submit">Send</button>`;

const getOptions = (values: readonly string[]) =>
  values.map((value) => ({ value, label: value }));

const example: Example = {
  featureId: 'FORM-A03-F09',
  title: 'Validation triggers',
  description:
    'validateOn is change, blur or submit, for the form or for one field (fields[path].validateOn). war-form-field-validated says why each check ran; setValue(path, value, { validate: false }) skips it, and text an input method is composing is read when it ends. Without validateOn, fields are checked at submit and then again as they change.',
  expectedBehavior:
    'With blur, errors appear when you leave a field. With submit, nothing is checked until Send.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'form',
      label: 'Form trigger',
      type: 'select',
      default: 'blur',
      options: getOptions(['blur', 'change', 'submit']),
    },
    {
      name: 'code',
      label: 'Trigger of Code',
      type: 'select',
      default: 'same as the form',
      options: getOptions(['same as the form', 'change', 'blur', 'submit']),
    },
  ],
  sources: demoSources(
    FIELDS,
    "form.validateOn = 'blur';\nform.fields = { code: { validateOn: 'change', rules: { required: true } } };\nform.addEventListener('war-form-field-validated', (event) => log(event.detail.reason));",
  ),
  async render(target, values) {
    const trigger = String(values['form'] ?? 'blur') as 'blur';
    const own = String(values['code'] ?? 'same as the form');
    const rules = { required: true };
    const log: string[] = [];
    await renderFormDemo(target, {
      fields: FIELDS,
      properties: {
        validateOn: trigger,
        fields: {
          name: { rules },
          city: { rules },
          code: {
            rules,
            ...(own !== 'same as the form' && {
              validateOn: own as 'change',
            }),
          },
        },
      },
      setup: (form) => {
        form.addEventListener('war-form-field-validated', (event) => {
          const { path, reason } = (
            event as CustomEvent<{ path: string; reason: string }>
          ).detail;
          log.push(`${path}: ${reason}`);
          const panel = target.querySelector('pre');
          if (panel) panel.textContent = JSON.stringify({ log }, null, 2);
        });
      },
      panel: () => ({ log }),
    });
  },
};

export default example;
