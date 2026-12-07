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
    featureId: 'ICON-A05-F05',
    title: 'Data as text alternative',
    description:
      'text-alt shows the full state as a sentence (visible) or only to assistive technology (sr); describe() returns it.',
    expectedBehavior: 'The sentence follows the button state.',
    controls: [
      choice('text-alt', 'Text alternative', 'visible', ['visible', 'sr']),
    ],
    render(target, v) {
      void v;
      void row;
      const doc = target.ownerDocument;
      const log = readout(doc, 'Ready');
      const btn = iconButton(doc, 'Pin', [
        ['icon', 'star'],
        ['toggle', true],
        ['tooltip', 'Keep on top'],
        ['text-alt', String(v['text-alt'])],
      ]) as Describe;
      target.append(row(doc, btn));
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Pin'],
      ['icon', 'star'],
      ['toggle', true],
      ['text-alt', 'visible'],
    ]),
);
