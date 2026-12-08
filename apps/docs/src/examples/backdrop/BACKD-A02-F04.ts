import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A02-F04',
    title: 'Page scroll lock',
    description:
      'lock-scroll locks page scrolling while shown without layout shift and restores it; nested locks are counted.',
    expectedBehavior: 'Scrolling the page stops while the backdrop is open.',
    controls: [check('lock-scroll', 'Lock scroll', true)],
    render(target, v) {
      const demo = backdropDemo(target, [
        ['open', true],
        ...(v['lock-scroll'] ? ([['lock-scroll', true]] as const) : []),
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['lock-scroll', true],
    ]),
);
