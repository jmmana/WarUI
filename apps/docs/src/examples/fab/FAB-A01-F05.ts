import {
  check,
  choice,
  fab,
  fabExample,
  fabSource,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A01-F05',
    title: 'Colour variants',
    description:
      'primary, secondary, surface and tonal colours built from theme tokens. tone and appearance take precedence when set.',
    expectedBehavior:
      'Changing the colour changes fill and text while keeping the contrast pairs of the theme.',
    controls: [
      choice('color', 'Colour', 'tonal', [
        'primary',
        'secondary',
        'surface',
        'tonal',
      ]),
    ],
    render(target, values) {
      const attributes: [string, string | true][] = [
        ['icon', '+'],
        ['label', 'Create'],
        ['color', String(values.color)],
      ];
      target.append(fab(target.ownerDocument, '', attributes));
    },
  },
  (frame) =>
    fabSource(frame, '', [
      ['icon', '+'],
      ['label', 'Create'],
      ['color', 'tonal'],
    ]),
);
