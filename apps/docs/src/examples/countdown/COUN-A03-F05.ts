import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

type Counter = HTMLElement & {
  start(): void;
  pause(): void;
  reset(): void;
  setTarget(value: string | number | Date | undefined): void;
  getRemaining(): number;
  calendarLink(kind?: 'google' | 'ics'): string | undefined;
};

export default countdownExample(
  {
    featureId: 'COUN-A03-F05',
    title: 'Action button when finished',
    description:
      'Content in slot="action" appears when the time ends, such as a Join now button.',
    expectedBehavior: 'When it ends the Join now button appears.',
    controls: [
      { name: 'duration', label: 'Duration', type: 'text', default: '4s' },
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const log = doc.createElement('output');
      log.style.display = 'block';
      const say = (text: string): void => {
        log.textContent = text;
      };
      const button = (text: string, run: () => void): HTMLButtonElement => {
        const b = doc.createElement('button');
        b.type = 'button';
        b.textContent = text;
        b.addEventListener('click', run);
        return b;
      };
      void button;
      const el = countdown(doc, '', [
        ['duration', String(v.duration)],
        ['autostart', true],
      ]) as Counter;
      const join = doc.createElement('button');
      join.slot = 'action';
      join.textContent = 'Join now';
      join.addEventListener('click', () => say('Joined'));
      el.append(join);
      target.append(el, log);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '4s'],
      ['autostart', true],
    ]),
);
