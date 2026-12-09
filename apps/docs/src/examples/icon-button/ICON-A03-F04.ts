import {
  check,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A03-F04',
    title: 'Disabled with reason',
    description:
      'disabled-reason shows why in the tooltip and a hidden description; focusable-disabled keeps the button reachable by keyboard.',
    expectedBehavior: 'The tooltip explains why the button is disabled.',
    controls: [check('focusable-disabled', 'Focusable', true)],
    render(target, v) {
      const doc = target.ownerDocument;
      void v;
      target.append(
        row(
          doc,
          iconButton(doc, 'Delete', [
            ['icon', 'close'],
            ['disabled', true],
            ['disabled-reason', 'You need edit permission'],
            ...(v['focusable-disabled']
              ? ([['focusable-disabled', true]] as const)
              : []),
          ]),
        ),
      );
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Delete'],
      ['icon', 'close'],
      ['disabled', true],
      ['disabled-reason', 'You need edit permission'],
      ['focusable-disabled', true],
    ]),
);
