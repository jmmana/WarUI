import {
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A02-F10',
    title: 'Tooltip on hover and focus',
    description:
      'The tooltip attribute sets the hover/focus hint (otherwise the label is used); the accessible name stays the label.',
    expectedBehavior: 'Hover or focus the button to see the tooltip text.',
    controls: [
      choice('tooltip', 'Tooltip', 'Add to favourites', [
        'Add to favourites',
        'Share this item',
      ]),
    ],
    render(target, { tooltip }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          ...['heart', 'star', 'search'].map((icon) =>
            iconButton(doc, `Icon ${icon}`, [
              ['icon', icon],
              ['tooltip', String(tooltip)],
            ]),
          ),
        ),
      );
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Favourite'],
      ['icon', 'heart'],
      ['tooltip', 'Add to favourites'],
    ]),
);
