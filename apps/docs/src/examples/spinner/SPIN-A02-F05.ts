import {
  card,
  choice,
  num,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

const STOP_PRESETS: Readonly<Record<string, string>> = {
  brand:
    'var(--war-color-primary), var(--war-color-success), var(--war-color-warning)',
  cool: 'var(--war-color-primary), var(--war-color-info, var(--war-color-success))',
  warm: 'var(--war-color-warning), var(--war-color-danger)',
  single: 'var(--war-color-primary)',
};

export default spinnerExample(
  {
    featureId: 'SPIN-A02-F05',
    title: 'Gradient and multicolour stroke',
    description:
      'Paints the rotating arc with a configurable SVG linear gradient whose colour stops and angle can be adjusted.',
    expectedBehavior:
      'The arc displays the chosen gradient stops and angle while turning.',
    controls: [
      choice('stops', 'Gradient stops', 'brand', [
        'brand',
        'cool',
        'warm',
        'single',
      ]),
      num('angle', 'Gradient angle (deg)', 45, 0, 360),
    ],
    render(target, { stops, angle }) {
      const doc = target.ownerDocument;
      const resolvedStops = STOP_PRESETS[String(stops)] ?? STOP_PRESETS.brand;
      target.append(
        card(
          doc,
          spinner(doc, [
            ['size', 'xl'],
            ['stroke-width', '12'],
            ['gradient', true],
            ['gradient-stops', resolvedStops ?? ''],
            ['gradient-angle', String(angle)],
            ['label', 'Syncing brand assets'],
          ]),
        ),
      );
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['size', 'xl'],
      ['gradient', true],
      [
        'gradient-stops',
        'var(--war-color-primary), var(--war-color-success), var(--war-color-warning)',
      ],
      ['gradient-angle', '45'],
      ['label', 'Syncing brand assets'],
    ]),
);
