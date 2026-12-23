import type { Example } from '../../lib/examples.js';
import { demoSources, field, renderFormDemo } from '../../lib/form-model-example.js';

const NAMES = ['name', 'email', 'password'];

const fields = `${field('a01f04-name', 'Name', 'name', 'required')}
${field('a01f04-email', 'Email', 'email', 'type="email" required')}
${field('a01f04-password', 'Password', 'password', 'type="password" required')}`;

const example: Example = {
  featureId: 'FORM-A01-F04',
  title: 'Touched tracking',
  description: 'A field becomes touched when it first loses focus, and stays so until reset.',
  expectedBehavior:
    'Tabbing through a field marks it touched and shows its error; Mark all touches every field; with the change trigger typing is enough.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'touchOn',
      label: 'Touched on',
      type: 'select',
      default: 'blur',
      options: [
        { value: 'blur', label: 'blur' },
        { value: 'change', label: 'change' },
      ],
    },
  ],
  sources: demoSources(
    fields,
    "form.onBlur = (path) => console.log(path);\nform.isFieldTouched('email');\nawait form.setTouched('email', false);\nform.formState.isTouched;",
    ' validate-on="blur" touch-on="blur"',
  ),
  async render(target, values) {
    await renderFormDemo(target, {
      fields,
      attributes: { 'validate-on': 'blur', 'touch-on': String(values['touchOn'] ?? 'blur') },
      actions: {
        'Mark all': async (form) => {
          for (const name of NAMES) await form.setTouched(name);
        },
        'Clear email touched': (form) => form.setTouched('email', false),
      },
      panel: (form) => ({ isTouched: form.isTouched, touchedFields: form.touchedFields }),
    });
  },
};

export default example;
