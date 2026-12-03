import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
  choice,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A03-F12',
    title: 'Responsive rules',
    description: 'Change size, position or visibility by breakpoint.',
    expectedBehavior:
      'Resize the window: below 600px the button is small and centred, above 1200px it hides.',
    controls: [
      choice('width', 'Rules', 'mobile-small', [
        'mobile-small',
        'hide-on-desktop',
        'none',
      ]),
    ],
    render(target, { width }) {
      const { root } = backToTopDemo(target.ownerDocument, [
        ['threshold', '40'],
        ...(width === 'none'
          ? []
          : ([
              [
                'responsive',
                width === 'hide-on-desktop'
                  ? JSON.stringify([{ minWidth: 1200, hidden: true }])
                  : JSON.stringify([
                      { maxWidth: 600, size: 'sm', position: 'bottom' },
                    ]),
              ],
            ] as const)),
      ]);
      target.append(root);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      [
        'responsive',
        '[{"maxWidth":600,"size":"sm"},{"minWidth":1200,"hidden":true}]',
      ],
    ]),
);
