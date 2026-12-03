import {
  check,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A01-F06',
    title: 'Filled and outlined variants',
    description:
      'filled picks the "<name>-filled" pair of a name. When no pair exists the outlined icon stays and a development warning is printed.',
    expectedBehavior:
      'Toggling filled swaps heart and star to their filled shapes; plus has no pair and stays outlined.',
    controls: [check('filled', 'Filled', true)],
    render(target, { filled }) {
      const doc = target.ownerDocument;
      const make = (icon: string) =>
        iconButton(doc, icon, [
          ['icon', icon],
          ...(filled ? ([['filled', true]] as [string, string | true][]) : []),
        ]);
      target.append(row(doc, make('heart'), make('star'), make('plus')));
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Favourite'],
      ['icon', 'heart'],
      ['filled', true],
    ]),
);
