import {
  attrs,
  check,
  panel,
  paragraph,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A06-F11',
    title: 'High-visibility pill card wrapper',
    description:
      'Wraps `overlay` and `fullscreen` spinners in an elevated pill/card surface when `show-card` is enabled so feedback stands out over busy maps, charts, or imagery.',
    expectedBehavior:
      'Enabling `show-card` wraps the indicator and label in a crisp elevated surface card that adapts to light, dark, and forced-colors themes.',
    controls: [
      check('showCard', 'Show card', true),
      { name: 'label', label: 'Label', type: 'text', default: 'Updating live telemetry...' },
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const box = panel(
        doc,
        paragraph(doc, 'Live geospatial heatmap & telemetry canvas'),
        paragraph(doc, 'Active nodes: 42 • Throughput: 12.4 GB/s • Alerts: 0'),
        spinner(doc, [
          ['overlay', true],
          ['loading', true],
          ['scrim', 'clear'],
          ['label', String(values.label ?? 'Updating live telemetry...')],
          ['label-placement', 'end'],
          ...attrs(values, { showCard: 'show-card' }),
        ]),
      );
      box.style.position = 'relative';
      box.style.minBlockSize = '9rem';
      box.style.background =
        'linear-gradient(135deg, color-mix(in srgb, var(--war-color-primary) 24%, var(--war-color-surface)), color-mix(in srgb, var(--war-color-success) 24%, var(--war-color-surface)))';
      target.append(box);
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['overlay', true],
      ['loading', true],
      ['show-card', true],
      ['scrim', 'clear'],
      ['label', 'Updating live telemetry...'],
      ['label-placement', 'end'],
    ]),
);
