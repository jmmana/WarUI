import {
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
    featureId: 'ICON-A05-F08',
    title: 'Tooltips and hover content',
    description:
      'The tooltip appears on hover and focus, stays while hovered, closes with Escape and is linked with aria-describedby.',
    expectedBehavior: 'Hover or focus the button, press Escape to dismiss.',
    controls: [
      {
        name: 'tooltip',
        label: 'Tooltip',
        type: 'text',
        default: 'Pin this item',
      },
    ],
    render(target, v) {
      void v;
      void row;
      const doc = target.ownerDocument;
      const log = readout(doc, 'Ready');
      const btn = iconButton(doc, 'Pin', [
        ['icon', 'star'],
        ['tooltip', String(v.tooltip)],
      ]) as Describe;
      target.append(row(doc, btn));
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Pin'],
      ['icon', 'star'],
      ['tooltip', 'Pin this item'],
    ]),
);
