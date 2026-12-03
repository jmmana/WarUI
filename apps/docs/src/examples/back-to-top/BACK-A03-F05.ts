import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
  check,
  choice,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A03-F05',
    title: 'Icon and label',
    description: 'Show an icon, a label or both.',
    expectedBehavior:
      'The label appears next to the icon, long labels are truncated, and without an icon the arrow returns when there is no label.',
    controls: [
      check('showLabel', 'Show label', true),
      choice('icon', 'Icon', 'arrow', ['arrow', 'chevron', 'none']),
    ],
    render(target, { showLabel, icon }) {
      const { root } = backToTopDemo(target.ownerDocument, [
        ['threshold', '40'],
        ['label', 'Back to the very top of this page'],
        ['icon', String(icon)],
        ...(showLabel === true ? ([['show-label', true]] as const) : []),
      ]);
      target.append(root);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['show-label', true],
      ['label', 'Top'],
      ['icon', 'chevron'],
    ]),
);
