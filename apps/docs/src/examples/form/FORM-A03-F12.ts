import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const FIELDS = `${field('a03f12', 'Password', 'password', 'type="password"')}
<button type="submit">Send</button>`;

const SEVERITIES = ['error', 'warning', 'info'] as const;

const createSelect = (name: string, label: string, value: string) => ({
  name,
  label,
  type: 'select' as const,
  default: value,
  options: SEVERITIES.map((option) => ({ value: option, label: option })),
});

const createToggle = (name: string, label: string, value: boolean) => ({
  name,
  label,
  type: 'checkbox' as const,
  default: value,
});

const example: Example = {
  featureId: 'FORM-A03-F12',
  title: 'Severity levels',
  description:
    'Every result has a severity: rules.*.severity and the results of validators say error, warning or info. Only submitBlockingSeverities (error by default) stop a submit, set aria-invalid and make form.valid false. getFieldState(path) keeps errors, warnings and infos apart, form.hasWarnings tells of warnings and confirmWarnings asks before sending them.',
  expectedBehavior:
    'A short password without a digit shows an error and a warning. With only warnings the form is sent, after a question when confirm warnings is on.',
  element: 'war-form',
  status: 'stable',
  controls: [
    createSelect('digit', 'Severity of the digit rule', 'error'),
    createSelect('length', 'Severity of the length rule', 'warning'),
    createSelect('caps', 'Severity of the Caps Lock message', 'info'),
    createToggle('error', 'error blocks', true),
    createToggle('warning', 'warning blocks', false),
    createToggle('info', 'info blocks', false),
    createToggle('confirm', 'confirm warnings on submit', false),
  ],
  sources: demoSources(
    FIELDS,
    "form.fields = { password: { rules: {\n  required: true,\n  minLength: { value: 12, severity: 'warning' },\n} } };\nform.submitBlockingSeverities = ['error'];\nform.confirmWarnings = true;",
  ),
  async render(target, values) {
    const get = (name: string, fallback: string) =>
      String(values[name] ?? fallback) as 'error';
    let isCapsOn = false;
    await renderFormDemo(target, {
      fields: FIELDS,
      properties: {
        validateOn: 'change',
        confirmWarnings: values['confirm'] === true,
        submitBlockingSeverities: SEVERITIES.filter(
          (name) => values[name] ?? name === 'error',
        ),
        fields: {
          password: {
            rules: {
              required: true,
              minLength: { value: 12, severity: get('length', 'warning') },
              pattern: {
                regex: '.*\\d.*',
                message: 'Add a digit.',
                severity: get('digit', 'error'),
              },
            },
          },
        },
        validators: {
          password: () =>
            isCapsOn
              ? {
                  key: 'caps',
                  message: 'Caps Lock is on.',
                  severity: get('caps', 'info'),
                }
              : null,
        },
      },
      setup: (form) =>
        form.addEventListener(
          'keydown',
          (event) => (isCapsOn = event.getModifierState('CapsLock')),
        ),
      panel: (form) => {
        const state = form.getFieldState('password');
        return {
          valid: form.valid,
          hasWarnings: form.hasWarnings,
          errors: state.errors?.map((result) => result.message),
          warnings: state.warnings?.map((result) => result.message),
          infos: state.infos?.map((result) => result.message),
        };
      },
    });
  },
};

export default example;
