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
    featureId: 'TEXTA-A02-F11',
    title: 'Dirty, touched and pristine flags',
    description:
      'Tracks whether the value has changed (dirty/pristine) or been visited (touched) and exposes flags to forms without noisy announcements.',
    expectedBehavior:
      'Editing updates dirty/pristine; blurring sets touched and reveals blur-timed errors; Reset restores pristine.',
    controls: [
      choice('state', 'Validate on', 'blur', ['blur', 'input', 'submit']),
    ],
    render(target, { state }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Support note'],
        ['required', true],
        ['default-value', ''],
        ['validate-on', String(state)],
        ['placeholder', 'Type then blur to see flags update'],
      ]) as HTMLElement & {
        dirty: boolean;
        touched: boolean;
        pristine: boolean;
        reset: () => void;
      };
      const flags = readout(doc, 'dirty: false · touched: false · pristine: true');
      const sync = () => {
        flags.textContent = `dirty: ${el.dirty} · touched: ${el.touched} · pristine: ${el.pristine}`;
      };

      el.addEventListener('war-text-area-input', sync);
      el.addEventListener('war-text-area-blur', sync);
      el.addEventListener('war-text-area-validate', sync);
      el.addEventListener('war-text-area-reset', sync);

      const bar = actions(doc, [{ label: 'Reset', onClick: () => el.reset() }]);
      target.append(stack(doc, el, flags, bar));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Support note'],
      ['required', true],
      ['validate-on', 'blur'],
    ]),
);
