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
    featureId: 'COUN-A05-F06',
    title: 'Item-level semantics',
    description:
      'In the units format each segment is a group named with its value, unit and position, such as "2 minutes, 2 of 3".',
    expectedBehavior: 'Each segment is announced on its own with its place.',
    controls: [choice('layout', 'Layout', 'cards', ['cards', 'inline'])],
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
        ['duration', '3725s'],
        ['format', 'units'],
        ['units', 'h,m,s'],
        ['layout', String(v.layout)],
        ['autostart', true],
      ]) as Described;
      target.append(el);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '3725s'],
      ['format', 'units'],
      ['units', 'h,m,s'],
    ]),
);
