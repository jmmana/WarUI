import {
  actions,
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A10-F03',
    title: 'Angular integration',
    description:
      'Standalone Angular wrapper with signal inputs, outputs, `ControlValueAccessor` (`ngModel` / `FormControl`), projected slot templates, and zoneless change detection.',
    expectedBehavior:
      'Editing, disabling, or resetting updates the Angular binding state panel without requiring Zone.js.',
    controls: [
      choice('binding', 'Binding', 'ngModel', [
        'ngModel',
        '[value]+(valueChange)',
        'FormControl',
      ]),
    ],
    render(target, { binding }) {
      const doc = target.ownerDocument;
      let modelValue = 'Angular signal note';
      let touched = false;
      const el = textArea(doc, '', [
        ['label', `Angular (${String(binding)})`],
        ['value', modelValue],
      ]) as HTMLElement & {
        value: string;
        disabled: boolean;
        reset: () => void;
      };

      const status = readout(
        doc,
        `binding=${String(binding)} | model="${modelValue}" | touched=${String(touched)}`,
      );

      el.addEventListener('war-change', (e) => {
        modelValue = (e as CustomEvent<{ value: string }>).detail.value;
        status.textContent = `binding=${String(binding)} | model="${modelValue}" | touched=${String(touched)}`;
      });
      el.addEventListener('war-text-area-blur', () => {
        touched = true;
        status.textContent = `binding=${String(binding)} | model="${modelValue}" | touched=${String(touched)}`;
      });

      const bar = actions(doc, [
        {
          label: 'Toggle disabled',
          onClick: () => {
            el.disabled = !el.disabled;
          },
        },
        {
          label: 'Reset',
          onClick: () => el.reset(),
        },
      ]);

      target.append(stack(doc, el, bar, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Angular note'],
      ['value', 'Angular signal note'],
    ]),
);
