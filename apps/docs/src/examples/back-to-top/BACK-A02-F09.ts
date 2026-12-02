import {
  actionButton,
  backToTopDemo,
  backToTopExample,
  backToTopSource,
  choice,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A02-F09',
    title: 'Scroll restoration compatibility',
    description: 'Back/forward navigation is never fought.',
    expectedBehavior:
      'Start a slow scroll, then simulate back navigation: the animation stops (interrupted) unless the option is off.',
    controls: [choice('restore', 'Restore scroll', 'auto', ['auto', 'off'])],
    render(target, { restore }) {
      const { root } = backToTopDemo(target.ownerDocument, [
        ['threshold', '40'],
        ['duration-ms', '3000'],
        ['restore-scroll', String(restore)],
      ]);
      const win = target.ownerDocument.defaultView;
      root.append(
        actionButton(target.ownerDocument, 'Simulate back navigation', () =>
          win?.dispatchEvent(new Event('popstate')),
        ),
      );
      target.append(root);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['container', '#panel'],
      ['restore-scroll', 'auto'],
    ]),
);
