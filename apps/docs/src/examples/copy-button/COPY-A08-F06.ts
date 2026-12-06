import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A08-F06',
    title: 'Forms and state integration',
    description:
      'Connects <war-copy-button> to form libraries and state stores via bindCopyButton(), tracking dirty state, copy count, external store updates, and clean resets.',
    expectedBehavior:
      'Copying marks the binding dirty; external store updates apply without fighting user input; Reset restores the baseline state.',
    controls: [
      choice('library', 'Form / Store recipe', 'react-hook-form', [
        'react-hook-form',
        'angular-forms',
        'pinia',
        'blazor-editform',
      ]),
    ],
    api: [
      {
        kind: 'function',
        name: 'bindCopyButton(), applyCopyButtonBinding()',
        description:
          'Connects a copy button to form libraries and external stores with dirty tracking and reset.',
      },
    ],
    async render(target, state) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const el = copyButton(target, 'Copy form field value', []);
      const out = doc.createElement('pre');
      const renderState = (info: {
        dirty: boolean;
        copyCount: number;
        lastCopied: string | undefined;
      }) => {
        out.textContent = `recipe=${String(state.library)} | dirty=${String(info.dirty)} | copyCount=${info.copyCount} | value="${String(el.value)}"`;
      };

      const binding = m.bindCopyButton(
        el as unknown as InstanceType<typeof m.WarCopyButton>,
        { value: `form-token-${String(state.library)}` },
        renderState,
      );
      renderState({
        dirty: binding.dirty,
        copyCount: binding.copyCount,
        lastCopied: binding.lastCopied,
      });

      const resetBtn = doc.createElement('button');
      resetBtn.type = 'button';
      resetBtn.textContent = 'Reset form binding';
      resetBtn.addEventListener('click', () => binding.reset());

      target.append(doc.createElement('br'), resetBtn, out);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy form field value', [
      ['value', 'form-token-react-hook-form'],
    ]),
);
