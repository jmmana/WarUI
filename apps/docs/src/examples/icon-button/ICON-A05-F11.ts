import {
  check,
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
    featureId: 'ICON-A05-F11',
    title: 'Touch and magnification',
    description:
      'touch-target (and coarse pointers) give a 44 px target, labels wrap instead of scrolling and spacing keeps taps apart.',
    expectedBehavior:
      'Resize or zoom to 400 percent: nothing needs horizontal scrolling.',
    controls: [check('touch-target', 'Large touch target', true)],
    render(target, v) {
      void v;
      void row;
      const doc = target.ownerDocument;
      const log = readout(doc, 'Ready');
      const btn = iconButton(doc, 'Pin', [
        ['icon', 'star'],
        ['label', 'Pin'],
        ['show-label', true],
        ...(v['touch-target'] ? ([['touch-target', true]] as const) : []),
      ]) as Describe;
      target.append(row(doc, btn));
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Pin'],
      ['show-label', true],
      ['touch-target', true],
    ]),
);
