import {
  check,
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
    featureId: 'COUN-A05-F11',
    title: 'Touch and magnification',
    description:
      'Segments wrap at narrow widths, the action slot gets 44 px targets on coarse pointers and nothing needs horizontal scrolling at 400 percent zoom.',
    expectedBehavior: 'Zoom in: the timer wraps instead of scrolling sideways.',
    controls: [check('cards', 'Card layout', true)],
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
        ['duration', '3d'],
        ['units', 'd,h,m,s'],
        ['format', 'units'],
        ...(v.cards ? ([['layout', 'cards']] as const) : []),
        ['autostart', true],
      ]) as Described;
      target.append(el);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '3d'],
      ['format', 'units'],
      ['layout', 'cards'],
    ]),
);
