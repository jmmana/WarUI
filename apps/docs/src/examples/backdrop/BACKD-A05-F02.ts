import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

type Described = HTMLElement & {
  describe(): string;
  describeChanges(): string;
};

export default backdropExample(
  {
    featureId: 'BACKD-A05-F02',
    title: 'Keyboard map',
    description:
      'WAR_BACKDROP_KEYS lists every key: Escape, Tab, the swipe arrows and Enter or Space on buttons.',
    expectedBehavior: 'Press Escape: a modal layer closes.',
    controls: [check('modal', 'Modal (Escape closes)', true)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ['open', true],
        ...(v.modal ? ([['modal', true]] as const) : []),
      ]);
      const layer = demo.backdrop as unknown as Described;
      void layer;
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['modal', true],
    ]),
);
