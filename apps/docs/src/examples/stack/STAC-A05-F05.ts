import {
  apply,
  check,
  choice,
  stack,
  stackExample,
  stackSource,
  text,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A05-F05',
    title: 'Contrast of dividers and surfaces',
    description:
      'Dividers and the surface backdrop use theme tokens that keep their contrast in light and dark.',
    expectedBehavior: 'Dividers and text stay legible in both themes.',
    controls: [
      choice('theme', 'theme', 'light', ['light', 'dark']),
      check('divider', 'divider', true),
      check('surface', 'surface', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = stack(doc, [['padding', 'md']], 3);
      apply(el, values, ['theme', 'divider', 'surface']);
      target.append(el);
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['theme', 'dark'],
      ['divider', true],
      ['surface', true],
    ]),
);
