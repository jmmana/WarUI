import {
  attrs,
  check,
  choice,
  panel,
  paragraph,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A06-F09',
    title: 'Overlay backdrop scrim styles',
    description:
      'Configures the overlay backdrop behind `overlay` and `fullscreen` spinners (`scrim="dim" | "blur" | "clear"`), falling back to a non-blurred surface under `prefers-reduced-transparency`.',
    expectedBehavior:
      'Switching scrim modes updates backdrop dimming, frosted blur, or clear floating presentation immediately.',
    controls: [
      choice('scrim', 'Scrim', 'blur', ['dim', 'blur', 'clear']),
      check('loading', 'Show overlay', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const box = panel(
        doc,
        paragraph(doc, 'Quarterly telemetry table'),
        paragraph(doc, 'Rows: 1,240 synced • Region: US-East • Latency: 18 ms'),
        spinner(doc, [
          ['overlay', true],
          ['show-card', true],
          ['label', 'Refreshing rows...'],
          ['label-placement', 'end'],
          ...attrs(values, { scrim: 'scrim', loading: 'loading' }),
        ]),
      );
      box.style.position = 'relative';
      box.style.minBlockSize = '8rem';
      target.append(box);
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['overlay', true],
      ['loading', true],
      ['scrim', 'blur'],
      ['label', 'Refreshing rows...'],
    ]),
);
