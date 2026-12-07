import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A02-F02',
    title: 'Escape key dismissal',
    description:
      'dismiss-on-escape closes only the topmost backdrop on Escape and returns focus to the element that had it.',
    expectedBehavior:
      'Press Escape to close; focus returns to the toggle button.',
    controls: [check('dismiss-on-escape', 'Dismiss on Escape', true)],
    render(target, v) {
      const demo = backdropDemo(target, [
        ['open', true],
        ...(v['dismiss-on-escape']
          ? ([['dismiss-on-escape', true]] as const)
          : []),
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['dismiss-on-escape', true],
    ]),
);
