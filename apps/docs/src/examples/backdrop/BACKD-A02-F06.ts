import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A02-F06',
    title: 'Passive mode',
    description:
      'passive dims without blocking interaction; clicks pass through and it never dismisses.',
    expectedBehavior: 'The page button stays clickable under the dim.',
    controls: [check('passive', 'Passive', true)],
    render(target, v) {
      const demo = backdropDemo(target, [
        ['open', true],
        ['dismiss-on-click', true],
        ...(v.passive ? ([['passive', true]] as const) : []),
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['passive', true],
    ]),
);
