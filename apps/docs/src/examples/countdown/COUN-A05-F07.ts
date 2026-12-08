import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

type Described = HTMLElement & {
  describe(): string;
  describeChanges(): string;
  announceNow(): string;
};

export default countdownExample(
  {
    featureId: 'COUN-A05-F07',
    title: 'Pointer-free alternatives',
    description:
      'Every action has a method and a key: start, pause, reset, add time and announce, so nothing needs a mouse.',
    expectedBehavior: 'Use the keyboard to run and adjust the timer.',
    controls: [
      { name: 'key-step', label: 'Key step', type: 'text', default: '15s' },
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const log = doc.createElement('output');
      log.style.display = 'block';
      const btn = (text: string, run: () => void): HTMLButtonElement => {
        const b = doc.createElement('button');
        b.type = 'button';
        b.textContent = text;
        b.addEventListener('click', run);
        return b;
      };
      void btn;
      const el = countdown(doc, '', [
        ['duration', '3m'],
        ['keys', true],
        ['key-step', String(v['key-step'])],
        ['label', 'Break timer'],
      ]) as Described;
      target.append(
        el,
        btn('Announce time', () => {
          log.textContent = el.announceNow();
        }),
        log,
      );
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '3m'],
      ['keys', true],
      ['key-step', '15s'],
    ]),
);
