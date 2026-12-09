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
    featureId: 'COUN-A04-F10',
    title: 'Data-driven lists of countdowns',
    description:
      'war-countdown-list renders many countdowns from items on one shared clock; items are keyed by id so updates are batched.',
    expectedBehavior: 'Add and remove items without restarting the others.',
    controls: [check('extra', 'Extra item', false)],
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
      const l = countdownList(doc, '', [['autostart', '']]) as HTMLElement & {
        items: unknown;
      };
      l.items = [
        { id: 'a', label: 'Order A', duration: '30m' },
        { id: 'b', label: 'Order B', duration: '45m' },
        ...(v.extra ? [{ id: 'c', label: 'Order C', duration: '1h' }] : []),
      ];
      target.append(l);
    },
  },
  (frame) => source(frame, '', [['autostart', true]]),
);
