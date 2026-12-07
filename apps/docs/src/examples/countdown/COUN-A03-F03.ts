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
    featureId: 'COUN-A03-F03',
    title: 'Milestone triggers',
    description:
      'milestones lists remaining times; war-milestone fires once for each, even when time jumps past several.',
    expectedBehavior:
      'Each milestone is logged once as the countdown passes it.',
    controls: [
      {
        name: 'milestones',
        label: 'Milestones',
        type: 'text',
        default: '50s,30s,10s',
      },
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
        ['duration', '1m'],
        ['milestones', String(v.milestones)],
        ['autostart', true],
      ]) as Counter;
      const seen: string[] = [];
      el.addEventListener('war-milestone', (e) => {
        seen.push(`${(e as CustomEvent<{ at: number }>).detail.at}s`);
        say(`Milestones: ${seen.join(', ')}`);
      });
      target.append(el, log);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '1m'],
      ['milestones', '50s,30s,10s'],
      ['autostart', true],
    ]),
);
