import {
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  readout,
  row,
} from '../../lib/icon-button-example.js';

type Describe = HTMLElement & {
  describe(): string;
  describeChanges(): string;
};

export default iconButtonExample(
  {
    featureId: 'ICON-A05-F10',
    title: 'Reduced motion',
    description:
      'Animations and transitions stop under prefers-reduced-motion; motion="reduce" or "full" overrides the system setting.',
    expectedBehavior: 'With reduce the icon animation never plays.',
    controls: [choice('motion', 'Motion', 'auto', ['auto', 'reduce', 'full'])],
    render(target, v) {
      void v;
      void row;
      const doc = target.ownerDocument;
      const log = readout(doc, 'Ready');
      const btn = iconButton(doc, 'Pin', [
        ['icon', 'star'],
        ['animation', 'pulse'],
        ['toggle', true],
        ['motion', String(v.motion)],
      ]) as Describe;
      const play = doc.createElement('button');
      play.textContent = 'Play';
      play.addEventListener('click', () => {
        log.textContent = (btn as unknown as { play(): boolean }).play()
          ? 'Played'
          : 'Skipped (reduced motion)';
      });
      target.append(row(doc, btn, play), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Pin'],
      ['icon', 'star'],
      ['motion', 'reduce'],
    ]),
);
