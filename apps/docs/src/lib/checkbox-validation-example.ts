import type { WarCheckbox } from '@warlockcode/warui';
import type { Example } from './examples.js';

const features = [
  ['Required constraint', 'Require a checked value and expose valueMissing.'],
  ['Custom validation', 'Run a consumer validator and display its message.'],
  ['Validity API', 'Check, report, and clear native or custom validity.'],
  ['Error message', 'Associate visible validation feedback with the control.'],
  ['Form participation', 'Submit checked values through native form data.'],
  ['Validation timing', 'Choose change, blur, or submit validation timing.'],
  ['Group validation', 'Enforce minimum and maximum group selections.'],
  ['Server errors', 'Hydrate and clear server-provided validation errors.'],
  ['Live feedback', 'Optionally show a success message after validation.'],
  ['Form libraries', 'Synchronize dirty and touched field state.'],
  ['Reset behavior', 'Restore defaults and clear client and server errors.'],
  [
    'Validation summary',
    'Register an error summary entry that focuses the control.',
  ],
] as const;

export function checkboxValidationExample(featureId: string): Example {
  const index = Number(featureId.slice(-2)) - 1;
  const feature = features[index];
  if (
    !feature ||
    featureId !== `CHEC-A06-F${String(index + 1).padStart(2, '0')}`
  )
    throw new Error(`Unknown checkbox validation feature: ${featureId}`);
  return {
    featureId,
    title: feature[0],
    description: feature[1],
    expectedBehavior: feature[1],
    element: 'war-checkbox',
    controls: [
      {
        name: 'required',
        label: 'Required',
        type: 'checkbox',
        default: index === 0,
      },
      {
        name: 'serverError',
        label: 'Server error',
        type: 'text',
        default: index === 7 ? 'This value is already used.' : '',
      },
      {
        name: 'showValid',
        label: 'Show valid message',
        type: 'checkbox',
        default: index === 8,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'required, validator, errorMessage, serverError',
        description: 'Configure constraints and custom feedback.',
      },
      {
        kind: 'property',
        name: 'validateOn, showValid, validMessage',
        description:
          'Control when validation runs and how valid feedback appears.',
      },
      {
        kind: 'method',
        name: 'checkValidity, reportValidity, setCustomValidity, reset',
        description:
          'Use validity and reset methods from forms or application code.',
      },
      {
        kind: 'method',
        name: 'setFormFieldState',
        description: 'Synchronize dirty and touched state with a form library.',
      },
    ],
    sources: {
      html: '<war-checkbox name="terms" value="accepted" label="Accept the terms" required></war-checkbox>',
      react:
        '<WarCheckbox name="terms" value="accepted" label="Accept the terms" required />',
      angular:
        '<war-checkbox name="terms" value="accepted" label="Accept the terms" required></war-checkbox>',
      vue: '<WarCheckbox name="terms" value="accepted" label="Accept the terms" required />',
      blazor:
        '<WarCheckbox Name="terms" Value="accepted" Label="Accept the terms" Required="true" />',
    },
    async render(target, values) {
      const { WarCheckbox: Checkbox } = await import('@warlockcode/warui');
      const checkbox = new Checkbox() as WarCheckbox;
      checkbox.label = 'Accept the terms';
      checkbox.name = 'terms';
      checkbox.value = 'accepted';
      checkbox.required = Boolean(values.required);
      checkbox.serverError = String(values.serverError ?? '');
      checkbox.validateOn = 'change';
      checkbox.showValid = Boolean(values.showValid);
      checkbox.validMessage = 'Looks good.';
      const summary = document.createElement('div');
      summary.setAttribute('part', 'validation-summary');
      checkbox.validationSummary = summary;
      target.append(checkbox, summary);
    },
  };
}
