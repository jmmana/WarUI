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
    featureId: 'ICON-A05-F09',
    title: 'High contrast and forced colours',
    description:
      'In forced-colours mode borders, a double border for pressed, a dashed border for disabled and a thick focus ring use system colours.',
    expectedBehavior:
      'Enable forced colours in the browser tools: states stay distinguishable.',
    controls: [check('toggle', 'Pressed', true)],
    render(target, v) {
      void v;
      void row;
      const doc = target.ownerDocument;
      const log = readout(doc, 'Ready');
      const btn = iconButton(doc, 'Pin', [
        ['icon', 'star'],
        ['toggle', true],
        ...(v.toggle ? ([['active', true]] as const) : []),
      ]) as Describe;
      const off = iconButton(doc, 'Off', [
        ['icon', 'star'],
        ['disabled', true],
      ]);
      target.append(row(doc, btn, off));
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Pin'],
      ['toggle', true],
      ['active', true],
    ]),
);
