import {
  apply,
  check,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A05-F06',
    title: 'Forced colors adaptation',
    description:
      'Under forced-colors the dividers and borders switch to system colors; the high-contrast theme previews it.',
    expectedBehavior:
      'The high-contrast theme shows dividers and borders in solid system-style colors.',
    controls: [
      check('forced-colors', 'Simulate forced colors', true),
      check('divider', 'divider', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = stack(
        doc,
        [
          ['bordered', true],
          ['padding', 'md'],
        ],
        3,
      );
      apply(el, values, ['divider']);
      el.setAttribute(
        'theme',
        values['forced-colors'] === true ? 'high-contrast' : 'auto',
      );
      target.append(el);
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['theme', 'high-contrast'],
      ['divider', true],
      ['bordered', true],
    ]),
);
