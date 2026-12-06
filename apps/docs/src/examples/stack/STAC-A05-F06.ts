import {
  apply,
  check,
  frame as box,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A05-F06',
    title: 'Windows High Contrast (forced-colors: active) adaptation',
    description:
      'Adapts borders, surface backdrops, dividers, and focus rings to CSS system colors (Canvas, CanvasText, ButtonBorder, Highlight) under @media (forced-colors: active).',
    expectedBehavior:
      'Dividers, borders, and focus outlines adapt cleanly to system colors without losing visibility.',
    controls: [
      check('forced-colors', 'Simulate forced-colors', true),
      check('divider', 'Divider', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const simulated = values['forced-colors'] === true;
      const element = stack(
        doc,
        [
          ['surface', true],
          ['bordered', true],
          ['gap', 'sm'],
          ['theme', simulated ? 'high-contrast' : 'auto'],
        ],
        3,
        ['Account', 'Privacy', 'Notifications'],
      );
      apply(element, values, ['divider']);
      if (simulated) {
        element.style.setProperty('--war-stac-surface-bg', 'Canvas');
        element.style.setProperty('--war-stac-border-color', 'ButtonBorder');
        element.style.setProperty('--war-stac-divider-color', 'ButtonBorder');
        element.style.setProperty('--war-stac-focus-ring-color', 'Highlight');
      }
      const info = readout(
        doc,
        simulated
          ? 'forced-colors: Canvas / CanvasText / ButtonBorder / Highlight'
          : 'Standard theme colors active',
      );
      target.append(box(doc, 'inline-size:24rem;padding:0.5rem', element, info));
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['surface', true],
      ['bordered', true],
      ['divider', true],
    ]),
);
