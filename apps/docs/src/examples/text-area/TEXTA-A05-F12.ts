import {
  actions,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A05-F12',
    title: 'Events and imperative API',
    description:
      'Emits typed, cancelable events in documented lifecycle order and exposes imperative methods that remain safe before mount.',
    expectedBehavior:
      'Focusing, typing, selecting, blurring, or validating logs events in order without stealing focus on canceled invalid events.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Event log field'],
        ['required', true],
        ['placeholder', 'Interact or click Validate…'],
      ]) as HTMLElement & {
        reportValidity?: () => boolean;
        setValue?: (v: string) => void;
      };
      const log: string[] = [];
      const status = readout(doc, 'Event order: none yet.');
      const record = (name: string) => {
        log.push(name);
        if (log.length > 6) log.shift();
        status.textContent = `Events: ${log.join(' → ')}`;
      };
      for (const name of [
        'war-text-area-focus',
        'war-text-area-input',
        'war-text-area-select',
        'war-text-area-change',
        'war-text-area-blur',
        'war-text-area-invalid',
      ]) {
        el.addEventListener(name, () => record(name.replace('war-text-area-', '')));
      }
      const bar = actions(doc, [
        {
          label: 'Validate',
          onClick: () => {
            el.reportValidity?.();
          },
        },
        {
          label: 'Set value',
          onClick: () => {
            el.setValue?.('Imperative update');
          },
        },
      ]);
      target.append(stack(doc, el, bar, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Event log field'],
      ['required', true],
    ]),
);
