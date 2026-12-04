import {
  badge,
  badgeExample,
  badgeSource,
  card,
  check,
  row,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A03-F07',
    title: 'Border and ring',
    description:
      'The ring attribute adds a ring that separates the badge from its host. Its width is a token (--war-badge-ring-width) and ring-color accepts a validated custom colour; invalid colours are ignored. In forced-colour mode the ring becomes an outline.',
    expectedBehavior:
      'Turning the ring on separates the badge from the card behind it.',
    controls: [check('ring', 'Ring', true)],
    render(target, { ring }) {
      const doc = target.ownerDocument;
      const host = card(
        doc,
        badge(doc, '', [
          ['text', '4'],
          ['variant', 'danger'],
          ['shape', 'circle'],
          ['label', '4 alerts'],
          ['ribbon', 'top-end'],
          ['ribbon-style', 'corner'],
          ...(ring ? ([['ring', true]] as [string, true][]) : []),
        ]),
      );
      target.append(row(doc, host));
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', '4'],
      ['variant', 'danger'],
      ['shape', 'circle'],
      ['label', '4 alerts'],
      ['ring', true],
    ]),
);
