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
    featureId: 'COUN-A05-F12',
    title: 'Descriptions of change over time',
    description:
      'describeChanges() lists what changed since the last request, such as running and paused, and fires war-change-summary.',
    expectedBehavior: 'Start and pause, then ask what changed.',
    controls: [
      { name: 'label', label: 'Label', type: 'text', default: 'Timer' },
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
        ['label', String(v.label)],
      ]) as Described;
      target.append(
        el,
        btn('Start', () => (el as unknown as { start(): void }).start()),
        btn('Pause', () => (el as unknown as { pause(): void }).pause()),
        btn('What changed?', () => {
          log.textContent = el.describeChanges();
        }),
        log,
      );
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '1m'],
      ['label', 'Timer'],
    ]),
);
