import {
  apply,
  check,
  choice,
  frame as box,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A05-F05',
    title: 'WCAG 2.2 AA contrast on dividers & surface backdrops',
    description:
      'Stack dividers (--war-stac-divider-color) and optional surface backdrops (--war-stac-surface-bg) adapt to light and dark themes while maintaining WCAG 2.2 AA contrast.',
    expectedBehavior:
      'Dividers and surface text remain crisp and legible across both light and dark themes.',
    controls: [
      choice('theme', 'Theme', 'light', ['light', 'dark']),
      check('divider', 'Divider', true),
      check('surface', 'Surface', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['bordered', true],
          ['gap', 'sm'],
        ],
        3,
        ['Primary section', 'Secondary section', 'Tertiary section'],
      );
      apply(element, values, ['theme', 'divider', 'surface']);
      const info = readout(
        doc,
        `theme=${String(values['theme'])} divider=${Boolean(values['divider'])} surface=${Boolean(values['surface'])} (AA text >= 4.5:1, borders >= 3:1)`,
      );
      target.append(box(doc, 'inline-size:24rem;padding:0.5rem', element, info));
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['theme', 'dark'],
      ['divider', true],
      ['surface', true],
    ]),
);
