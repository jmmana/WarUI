import {
  buttonGroupExample,
  choice,
  valuedGroup,
  valuedSource,
  type ValuedButton,
} from '../../lib/button-group-example.js';

const items: readonly ValuedButton[] = [
  ['Bold', 'bold'],
  ['Italic', 'italic'],
  ['Underline', 'underline'],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A08-F06',
    title: 'Forms and state integration',
    description:
      'WarButtonGroup is form-associated (ElementInternals) with name, selectedValues, and formResetCallback, while emitting war-change for react-hook-form Controller, Angular FormControl, and VeeValidate without glue code.',
    expectedBehavior:
      'Toggling buttons updates the library state (value, dirty, touched) and clicking Reset restores the default form value.',
    controls: [
      choice('library', 'Form library', 'react-hook-form', [
        'react-hook-form',
        'angular-forms',
        'vee-validate',
        'native-form',
      ]),
    ],
    api: [
      {
        kind: 'form',
        name: 'register, Controller, FormControl',
        description:
          'Form-associated WarButtonGroup and war-change integration for external form stores.',
      },
    ],
    async render(target, { library }) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const form = doc.createElement('form');
      const group = valuedGroup(doc, items, [
        ['label', 'Styles'],
        ['name', 'styles'],
        ['mode', 'multiple'],
        ['default-values', 'bold'],
      ]) as InstanceType<typeof m.WarButtonGroup>;

      const resetBtn = doc.createElement('button');
      resetBtn.type = 'reset';
      resetBtn.textContent = 'Reset form';
      resetBtn.style.marginBlockStart = '0.5rem';

      const state = {
        library: String(library),
        value: [] as unknown[],
        dirty: false,
        touched: false,
      };
      const line = doc.createElement('output');
      line.style.display = 'block';
      line.style.marginBlockStart = '0.5rem';
      const sync = (): void => {
        state.value = [...group.selectedValues];
        state.dirty = JSON.stringify(state.value) !== JSON.stringify(['bold']);
        line.textContent = JSON.stringify(state);
      };

      group.addEventListener('war-change', sync);
      group.addEventListener('focusout', () => {
        state.touched = true;
        sync();
      });
      form.addEventListener('reset', () => {
        queueMicrotask(() => {
          state.touched = false;
          sync();
        });
      });

      form.append(group, resetBtn);
      target.append(form, line);
      await group.updateComplete;
      sync();
    },
  },
  (frame) => {
    const base = valuedSource(frame, items, [
      ['label', 'Styles'],
      ['name', 'styles'],
      ['mode', 'multiple'],
      ['default-values', 'bold'],
    ]);
    return frame === 'html' ? `<form>\n${base}\n</form>` : base;
  },
);
