import {
  badge,
  badgeExample,
  badgeSource,
  choice,
  host,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A01-F04',
    title: 'Icon badge',
    description:
      'A built-in icon such as a check or a warning inside the badge. Use the icon slot for your own icon.',
    expectedBehavior:
      'Selecting an icon swaps the glyph; an unknown icon renders nothing and hides the badge.',
    controls: [
      choice('icon', 'Icon', 'check', [
        'check',
        'warning',
        'error',
        'info',
        'star',
        'missing',
      ]),
    ],
    render(target, { icon }) {
      const doc = target.ownerDocument;
      target.append(
        host(
          doc,
          badge(doc, '', [
            ['icon', String(icon)],
            ['tone', 'success'],
            ['label', 'Status'],
          ]),
        ),
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['icon', 'check'],
      ['tone', 'success'],
    ]),
);
