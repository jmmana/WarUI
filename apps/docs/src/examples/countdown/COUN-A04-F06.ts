import {
  check,
  countdownList,
  countdownListExample as example,
  countdownListSource as source,
} from '../../lib/countdown-example.js';

type Counter = HTMLElement & {
  start(): void;
  restart(): void;
  add(ms: number): boolean;
  extendIfWithin(windowMs: number, extendMs: number): boolean;
  getRemaining(): number;
};

export default example(
  {
    featureId: 'COUN-A04-F06',
    title: 'Cooking and interval timers',
    description:
      'war-countdown-list runs named timers from data; sequence starts each one when the previous finishes.',
    expectedBehavior: 'The timers run one after another and report the end.',
    controls: [check('sequence', 'Run in sequence', true)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const log = doc.createElement('output');
      log.style.display = 'block';
      const say = (text: string): void => {
        log.textContent = text;
      };
      const btn = (text: string, run: () => void): HTMLButtonElement => {
        const b = doc.createElement('button');
        b.type = 'button';
        b.textContent = text;
        b.addEventListener('click', run);
        return b;
      };
      void say;
      void btn;
      const l = countdownList(doc, '', [
        ['sequence', ''],
        ['interval', '250'],
      ]) as HTMLElement & { items: unknown; start(): void };
      if (!v.sequence) l.removeAttribute('sequence');
      l.items = [
        { id: 'warm', label: 'Warm up', duration: '5s' },
        { id: 'work', label: 'Work', duration: '8s' },
        { id: 'rest', label: 'Rest', duration: '4s' },
      ];
      l.addEventListener('war-item-finish', (e) =>
        say(`Finished ${(e as CustomEvent<{ id: string }>).detail.id}`),
      );
      l.addEventListener('war-sequence-end', () => say('Workout complete'));
      target.append(
        l,
        btn('Start', () => l.start()),
        log,
      );
    },
  },
  (frame) => source(frame, '', [['sequence', true]]),
);
