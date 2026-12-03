import {
  badge,
  badgeExample,
  badgeSource,
  check,
  number,
  row,
} from '../../lib/badge-example.js';

const SHORT = 'Three unread messages';
const LONG =
  'Three unread messages: two from the design team about the release review and one automated reminder that wraps over several lines.';

export default badgeExample(
  {
    featureId: 'BADG-A04-F04',
    title: 'Tooltip with details',
    description:
      'tooltip shows more detail on hover (after tooltip-delay) and on keyboard focus. Escape closes it, touch devices reach it through focus, and long text wraps. The badge is described by the tooltip.',
    expectedBehavior:
      'Hovering the badge shows the tooltip after the delay; Tab to the badge shows it at once; Escape hides it.',
    controls: [
      number('delay', 'Delay (ms)', 300, 0, 2000),
      check('long', 'Long text', false),
    ],
    render(target, { delay, long }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          badge(doc, '3', [
            ['variant', 'primary'],
            ['tooltip', long ? LONG : SHORT],
            ['tooltip-delay', String(delay)],
          ]),
        ),
      );
      target.style.minBlockSize = '8rem';
    },
  },
  (frame) =>
    badgeSource(frame, '3', [
      ['variant', 'primary'],
      ['tooltip', SHORT],
      ['tooltip-delay', '300'],
    ]),
);
