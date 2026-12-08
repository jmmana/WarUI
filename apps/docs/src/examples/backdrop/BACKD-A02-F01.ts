import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A02-F01',
    title: 'Click to dismiss',
    description:
      'dismiss-on-click closes the backdrop when its dim layer is clicked; war-hide fires first and is cancelable. Without the flag clicks are ignored.',
    expectedBehavior: 'Click the dim layer to close it when the flag is on.',
    controls: [check('dismiss-on-click', 'Dismiss on click', true)],
    render(target, v) {
      const demo = backdropDemo(target, [
        ['open', true],
        ...(v['dismiss-on-click']
          ? ([['dismiss-on-click', true]] as const)
          : []),
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['dismiss-on-click', true],
    ]),
);
