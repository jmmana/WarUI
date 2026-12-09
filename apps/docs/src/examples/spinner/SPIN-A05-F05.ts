import {
  attrs,
  check,
  choice,
  liveSpinner,
  panel,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A05-F05',
    title: 'Windows High Contrast adaptation',
    description:
      'Adapts indicator strokes, dots, bars, and overlay cards to CSS system colours (`CanvasText`, `Highlight`, `Canvas`) under `@media (forced-colors: active)`.',
    expectedBehavior:
      'High-contrast mode switches indicators to `Highlight` / `CanvasText` and frames overlay cards with a crisp `1px solid CanvasText` border.',
    controls: [
      check('highContrast', 'Simulate forced-colors', true),
      choice('type', 'Variant', 'ring', ['ring', 'dots', 'bars']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const highContrast = Boolean(values.highContrast);
      const el = liveSpinner(doc, [
        ['overlay', true],
        ['loading', true],
        ['show-card', true],
        ['label', 'Loading table'],
        ['label-placement', 'bottom'],
        ...attrs(values, { type: 'type' }),
      ]);
      if (highContrast) {
        el.style.setProperty('--war-spinner-color', 'Highlight');
        el.style.setProperty('--war-spinner-track-color', 'GrayText');
        el.style.setProperty('--war-spinner-label-color', 'CanvasText');
      }
      const box = panel(
        doc,
        paragraph(doc, 'Quarterly financial records'),
        paragraph(
          doc,
          highContrast
            ? 'High-contrast system colours active.'
            : 'Default theme tokens active.',
        ),
        el,
      );
      if (highContrast) {
        box.style.background = 'Canvas';
        box.style.color = 'CanvasText';
        box.style.borderColor = 'CanvasText';
      }
      target.append(box);
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['overlay', true],
      ['loading', true],
      ['show-card', true],
      ['label', 'Loading table'],
    ]),
);
