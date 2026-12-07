import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A03-F07',
    title: 'Region-level loading',
    description:
      'The demo stage is the container: only that region is covered and the rest of the page stays usable.',
    expectedBehavior: 'Only the bordered region is dimmed.',
    controls: [check('loading', 'Loading', true)],
    render(target, v) {
      void v;
      const demo = backdropDemo(target, [
        ['open', true],
        ...(v.loading ? ([['loading', true]] as const) : []),
        ['message', 'Refreshing table'],
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['loading', true],
      ['container', '#table'],
    ]),
);
