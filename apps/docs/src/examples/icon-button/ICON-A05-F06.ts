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
    featureId: 'ICON-A05-F06',
    title: 'Item-level semantics',
    description:
      'Inside a group each button knows its item-position and item-count, which are spoken with the state.',
    expectedBehavior: 'The sentence includes "2 of 4".',
    controls: [
      {
        name: 'position',
        label: 'Position',
        type: 'number',
        default: 2,
        min: 1,
        max: 4,
      },
    ],
    render(target, v) {
      void v;
      void row;
      const doc = target.ownerDocument;
      const log = readout(doc, 'Ready');
      const btn = iconButton(doc, 'Pin', [
        ['icon', 'star'],
        ['item-position', String(v.position)],
        ['item-count', '4'],
        ['text-alt', 'visible'],
      ]) as Describe;
      target.append(row(doc, btn));
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Pin'],
      ['item-position', '2'],
      ['item-count', '4'],
    ]),
);
