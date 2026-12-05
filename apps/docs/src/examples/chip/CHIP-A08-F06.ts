import {
  chipGroup,
  chipsOf,
  choice,
  groupExample,
  groupWithChipsSource,
  readout,
} from '../../lib/chip-example.js';

export default groupExample(
  {
    featureId: 'CHIP-A08-F06',
    title: 'Forms and state integration',
    description:
      'WarChipGroup is form-associated (ElementInternals) with name, activeValues, and formResetCallback, while individual WarChip elements emit war-change for react-hook-form Controller, Angular FormControl, and VeeValidate without glue code.',
    expectedBehavior:
      'Toggling chips updates the library state (value, dirty, touched) and clicking Reset restores the form.',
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
          'Form-associated WarChipGroup and war-change integration for external form stores.',
      },
    ],
    async render(target, { library }) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const form = doc.createElement('form');
      const group = chipGroup(doc, '', [
        ['name', 'topics'],
        ['selection-mode', 'multiple'],
      ]) as InstanceType<typeof m.WarChipGroup>;
      group.append(
        ...chipsOf(doc, ['Design', 'Frontend', 'Accessibility'], []),
      );

      const resetBtn = doc.createElement('button');
      resetBtn.type = 'reset';
      resetBtn.textContent = 'Reset form';
      resetBtn.style.marginBlockStart = 'var(--war-space-sm)';

      const state = {
        library: String(library),
        value: [] as string[],
        dirty: false,
        touched: false,
      };
      const line = readout(doc);
      const sync = (): void => {
        state.value = [...group.activeValues];
        state.dirty = state.value.length > 0;
        line.textContent = JSON.stringify(state);
      };

      group.addEventListener('war-selection-change', sync);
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
    const base = groupWithChipsSource(
      frame,
      ['Design', 'Frontend', 'Accessibility'],
      [
        ['name', 'topics'],
        ['selection-mode', 'multiple'],
      ],
    );
    return frame === 'html' ? `<form>\n${base}\n</form>` : base;
  },
);
