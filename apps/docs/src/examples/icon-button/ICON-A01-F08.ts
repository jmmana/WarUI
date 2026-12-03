import {
  check,
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A01-F08',
    title: 'Icon with text label',
    description:
      'label is always the accessible name. show-label also draws it as text beside (end/start) or under (top/bottom) the icon; label-min-width-px hides the text on narrow viewports.',
    expectedBehavior:
      'The text appears at the chosen position and the accessible name never changes.',
    controls: [
      check('showLabel', 'Show label', true),
      choice('position', 'Label position', 'end', [
        'end',
        'start',
        'top',
        'bottom',
      ]),
    ],
    render(target, { showLabel, position }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          iconButton(doc, 'Add to cart', [
            ['icon', 'plus'],
            ['label-position', String(position)],
            ['label-min-width-px', '320'],
            ...(showLabel
              ? ([['show-label', true]] as [string, string | true][])
              : []),
          ]),
        ),
      );
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Add to cart'],
      ['icon', 'plus'],
      ['show-label', true],
      ['label-position', 'end'],
    ]),
);
