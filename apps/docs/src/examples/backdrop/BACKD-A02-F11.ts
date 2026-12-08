import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A02-F11',
    title: 'Confirm before dismiss',
    description:
      'The beforeDismiss hook decides whether a user dismissal may close the backdrop; blocked attempts fire war-dismiss-blocked.',
    expectedBehavior:
      'With the checkbox on, a click on the dim layer is refused.',
    controls: [check('unsaved', 'Unsaved work', true)],
    render(target, v) {
      const demo = backdropDemo(target, [
        ['open', true],
        ['dismiss-on-click', true],
      ]);
      demo.backdrop.beforeDismiss = () => !v.unsaved;
      demo.backdrop.addEventListener('war-dismiss-blocked', () => {
        demo.status.textContent = 'Dismiss blocked (unsaved work)';
      });
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['dismiss-on-click', true],
    ]),
);
