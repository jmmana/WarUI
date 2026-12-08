import type { WarTriStateCheckbox } from '@warlockcode/warui';
import type { Example } from './examples.js';
import { action, triStateExample } from './tri-state-example.js';

type Spec = {
  title: string;
  text: string;
  api: [string, string][];
  setup: (c: WarTriStateCheckbox, t: HTMLElement, refresh: () => void) => void;
};

const states = ['unchecked', 'indeterminate', 'checked'] as const;
function cycle(c: WarTriStateCheckbox, t: HTMLElement, r: () => void) {
  for (const s of states)
    action(t, s, () => {
      c.setState(s);
      r();
    });
}
function log(t: HTMLElement): HTMLElement {
  const o = t.ownerDocument.createElement('pre');
  t.append(o);
  return o;
}

const specs: Spec[] = [
  {
    title: 'Form field name and submitted value',
    text: 'Submit a form and read the FormData entry for the field name.',
    api: [
      ['name, value', 'Participate in FormData with the active state value.'],
    ],
    setup(c, t, r) {
      c.name = 'syncScope';
      const form = t.ownerDocument.createElement('form');
      t.append(form);
      form.append(c);
      cycle(c, t, r);
      const out = log(t);
      action(t, 'Submit Form', () => {
        out.textContent = JSON.stringify([...new FormData(form).entries()]);
      });
    },
  },
  {
    title: 'Required and allowIndeterminateAsValid',
    text: 'Toggle required rules and check validity in each state.',
    api: [
      [
        'required, allowIndeterminateAsValid',
        'Control which states satisfy a required field.',
      ],
    ],
    setup(c, t, r) {
      c.required = true;
      cycle(c, t, r);
      const out = log(t);
      action(t, 'Toggle allowIndeterminateAsValid', () => {
        c.allowIndeterminateAsValid = !c.allowIndeterminateAsValid;
      });
      action(t, 'Check Validity', () => {
        out.textContent = c.validity.valid ? 'valid' : 'invalid';
      });
    },
  },
  {
    title: 'Constraint Validation API',
    text: 'Call checkValidity and reportValidity and read validity and validationMessage.',
    api: [
      [
        'validity, validationMessage, checkValidity(), reportValidity()',
        'Native constraint validation surface.',
      ],
    ],
    setup(c, t, r) {
      c.required = true;
      cycle(c, t, r);
      const out = log(t);
      const show = () => {
        out.textContent = `valid=${c.validity.valid} message="${c.validationMessage}"`;
      };
      action(t, 'checkValidity()', () => {
        c.checkValidity();
        show();
      });
      action(t, 'reportValidity()', () => {
        c.reportValidity();
        show();
      });
      action(t, 'Set Custom Error', () => {
        c.setCustomValidity('Custom error');
        show();
      });
    },
  },
  {
    title: 'Custom validator and setCustomValidity',
    text: 'Disallow the indeterminate state with a validator predicate.',
    api: [
      [
        'validator, setCustomValidity(message)',
        'Custom validation predicate and message.',
      ],
    ],
    setup(c, t, r) {
      cycle(c, t, r);
      const out = log(t);
      action(t, 'Disallow Indeterminate', () => {
        c.validator = (s) =>
          s === 'indeterminate' ? 'Indeterminate not allowed' : true;
      });
      action(t, 'Validate', () => {
        out.textContent = c.validationMessage || 'valid';
      });
      action(t, 'Clear custom error', () => {
        c.setCustomValidity('');
      });
    },
  },
  {
    title: 'Validation timing',
    text: 'Choose when the error is displayed: change, blur or submit.',
    api: [
      [
        'validationTiming',
        'onChange, onBlur or onSubmit error display policy.',
      ],
    ],
    setup(c, t, r) {
      c.required = true;
      cycle(c, t, r);
      for (const timing of ['onChange', 'onBlur', 'onSubmit'] as const)
        action(t, timing, () => {
          c.validationTiming = timing;
        });
      action(t, 'Simulate Submit', () => {
        c.reportValidity();
      });
    },
  },
  {
    title: 'Invalid override and errorMessage',
    text: 'Force the invalid state and edit the error message.',
    api: [
      ['invalid, errorMessage', 'Explicit error state with a custom message.'],
    ],
    setup(c, t) {
      c.errorMessage = 'This choice has a problem.';
      action(t, 'Toggle invalid', () => {
        c.invalid = !c.invalid;
      });
      action(t, 'Change errorMessage', () => {
        c.errorMessage = 'Updated message.';
      });
    },
  },
  {
    title: 'war-invalid event payload',
    text: 'Trigger validation and inspect the war-invalid payload.',
    api: [
      ['war-invalid', 'Emits state, validity, validationMessage and source.'],
    ],
    setup(c, t, r) {
      c.required = true;
      cycle(c, t, r);
      const out = log(t);
      c.addEventListener('war-invalid', (e) => {
        out.textContent = JSON.stringify((e as CustomEvent).detail);
      });
      action(t, 'Trigger Invalid', () => {
        c.reportValidity();
      });
    },
  },
  {
    title: 'Fieldset disabled inheritance',
    text: 'Disable a surrounding fieldset and observe the control disable.',
    api: [
      [
        '<fieldset disabled>, formDisabledCallback',
        'Inherits disabled state from the form owner.',
      ],
    ],
    setup(c, t) {
      const set = t.ownerDocument.createElement('fieldset');
      set.append(c);
      t.append(set);
      action(t, 'Toggle Fieldset Disabled', () => {
        set.disabled = !set.disabled;
      });
    },
  },
  {
    title: 'Form snapshot serialization',
    text: 'Read a JSON snapshot of state, dirty, touched and validity.',
    api: [
      ['getFormSnapshot(), toJSON()', 'Structured snapshot of the form state.'],
    ],
    setup(c, t, r) {
      cycle(c, t, r);
      const out = log(t);
      const show = () => {
        out.textContent = JSON.stringify(c.getFormSnapshot(), null, 2);
      };
      c.addEventListener('war-change', () => queueMicrotask(show));
      action(t, 'Toggle required', () => {
        c.required = !c.required;
        show();
      });
      show();
    },
  },
  {
    title: 'Description helper text',
    text: 'Show helper text linked through aria-describedby.',
    api: [['description', 'Helper text rendered below the label.']],
    setup(c, t) {
      c.description = 'Choose how access propagates.';
      action(t, 'Edit description', () => {
        c.description = 'Updated helper text.';
      });
      action(t, 'Hide description', () => {
        c.description = '';
      });
    },
  },
  {
    title: 'formStateRestoreCallback',
    text: 'Simulate browser form state restoration.',
    api: [
      [
        'formStateRestoreCallback(state, mode)',
        'Restores a saved state value.',
      ],
    ],
    setup(c, t, r) {
      for (const s of ['indeterminate', 'checked'] as const)
        action(t, `Restore Saved '${s}'`, () => {
          c.formStateRestoreCallback(s);
          r();
        });
      action(t, 'Reset', () => {
        c.reset();
        r();
      });
    },
  },
  {
    title: 'Required indicator marker',
    text: 'Show a visual required marker that is hidden from assistive technology.',
    api: [
      [
        'required, showRequiredIndicator',
        'Visual asterisk marker, aria-hidden.',
      ],
    ],
    setup(c, t) {
      c.required = true;
      c.showRequiredIndicator = true;
      action(t, 'Toggle required', () => {
        c.required = !c.required;
      });
      action(t, 'Toggle showRequiredIndicator', () => {
        c.showRequiredIndicator = !c.showRequiredIndicator;
      });
    },
  },
];

export function triStateFormExample(featureId: string): Example {
  const index = Number(featureId.slice(-2)) - 1;
  const spec = specs[index];
  if (!spec || featureId !== `TRIS-A03-F${String(index + 1).padStart(2, '0')}`)
    throw new Error(`Unknown tri-state form feature: ${featureId}`);
  return triStateExample(
    {
      featureId,
      title: spec.title,
      description: spec.text,
      expectedBehavior: spec.text,
      controls: [],
      api: spec.api.map(([name, description]) => ({
        kind: 'member' as const,
        name,
        description,
      })),
    },
    (control, target, _values, refresh) => spec.setup(control, target, refresh),
  );
}
