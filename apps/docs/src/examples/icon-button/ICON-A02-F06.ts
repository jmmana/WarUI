import {
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A02-F06',
    title: 'Badge and indicator',
    description:
      'The badge attribute overlays a count or "dot"; the count is added to the accessible name and the position follows direction.',
    expectedBehavior: 'The badge appears at the corner (mirrored in RTL).',
    controls: [choice('badge', 'Badge', '3', ['3', '12', '99+', 'dot', ''])],
    render(target, { badge }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          ...['heart', 'star', 'search'].map((icon) =>
            iconButton(doc, `Icon ${icon}`, [
              ['icon', icon],
              ['badge', String(badge)],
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
      ['badge', '3'],
    ]),
);
