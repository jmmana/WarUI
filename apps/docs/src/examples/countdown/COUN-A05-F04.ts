import {
  choice,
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
    featureId: 'COUN-A05-F04',
    title: 'Screen-reader announcements',
    description:
      'verbosity off, brief or verbose controls a polite live region; verbose speaks start, pause and finish merged into one message.',
    expectedBehavior: 'Start and pause quickly: one message is spoken.',
    controls: [
      choice('verbosity', 'Verbosity', 'verbose', ['off', 'brief', 'verbose']),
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
        ['duration', '1m'],
        ['verbosity', String(v.verbosity)],
      ]) as Described;
      target.append(
        el,
        btn('Start', () => (el as unknown as { start(): void }).start()),
        btn('Pause', () => (el as unknown as { pause(): void }).pause()),
      );
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '1m'],
      ['verbosity', 'verbose'],
    ]),
);
