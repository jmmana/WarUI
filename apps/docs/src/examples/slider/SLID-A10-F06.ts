import {
  bindWarSliderFormControl,
  createWarSliderHookFormBinding,
  type WarSlider,
} from '@warlockcode/warui';
import {
  actionButton,
  choice,
  readout,
  row,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A10-F06',
    title: 'Forms and state integration',
    description:
      'Recipes for React Hook Form, Angular FormControl, and external state stores, tracking dirty/touched state, resets, and drag-safe external updates.',
    expectedBehavior:
      'Dirty and error states stay accurate, reset restores defaults, and external updates defer during drag.',
    controls: [
      choice('library', 'Form / State library', 'angular-form-control', [
        'angular-form-control',
        'react-hook-form',
      ]),
    ],
    render(target, { library }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Risk tolerance'],
        ['name', 'risk'],
        ['min', '10'],
        ['max', '100'],
        ['default-value', '30'],
        ['value', '30'],
        ['show-value', true],
      ]) as WarSlider;
      el.validators = [
        (val) => (Number(val) < 20 ? 'Must be at least 20' : null),
      ];

      const out = readout(doc);
      const binding = bindWarSliderFormControl(el, {
        onChange: (snap) => {
          out.textContent = `${library}: value=${snap.value}, dirty=${snap.dirty}, touched=${snap.touched}, valid=${snap.valid}`;
        },
        onBlur: (snap) => {
          out.textContent = `${library} (blur): touched=${snap.touched}, errors=${snap.errors.join(', ') || 'none'}`;
        },
        onReset: (snap) => {
          out.textContent = `${library} (reset): value=${snap.value}, dirty=${snap.dirty}`;
        },
      });
      const rhf = createWarSliderHookFormBinding({
        name: 'risk',
        defaultValue: 30,
      });
      if (library === 'react-hook-form') {
        rhf.register(el);
      }
      const initial = binding.getSnapshot();
      out.textContent = `${library}: value=${initial.value}, dirty=${initial.dirty}, touched=${initial.touched}, valid=${initial.valid}`;

      const externalBtn = actionButton(doc, 'External update → 70', () => {
        const applied = binding.setValue(70);
        const snap = binding.getSnapshot();
        out.textContent = `${library}: externalApplied=${applied}, value=${snap.value}, dirty=${snap.dirty}`;
      });
      const resetBtn = actionButton(doc, 'Reset', () => {
        binding.reset();
      });

      target.append(stack(doc, el, row(doc, externalBtn, resetBtn), out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Risk tolerance'],
      ['name', 'risk'],
      ['min', '10'],
      ['max', '100'],
      ['default-value', '30'],
      ['value', '30'],
      ['show-value', true],
    ]),
);
