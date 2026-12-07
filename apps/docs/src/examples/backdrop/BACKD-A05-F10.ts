import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

type Described = HTMLElement & {
  describe(): string;
  describeChanges(): string;
};

export default backdropExample(
  {
    featureId: 'BACKD-A05-F10',
    title: 'Reduced motion',
    description:
      'Transitions and the shimmer stop under prefers-reduced-motion; motion="reduce" or "full" overrides the system setting.',
    expectedBehavior: 'With reduce the layer appears instantly.',
    controls: [choice('motion', 'Motion', 'auto', ['auto', 'reduce', 'full'])],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ['loading', true],
        ['skeleton', true],
        ['motion', String(v.motion)],
      ]);
      const layer = demo.backdrop as unknown as Described;
      void layer;
    },
  },
  (frame) => backdropSource(frame, '', [['motion', 'reduce']]),
);
