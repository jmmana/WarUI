import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A03-F09',
    title: 'Counted loading requests',
    description:
      'beginLoading() and endLoading() count overlapping requests; the layer hides only when all have finished and war-count-change reports the counter.',
    expectedBehavior:
      'Start two loads, finish both: it hides after the second.',
    controls: [check('loading', 'Spinner', true)],
    render(target, v) {
      void v;
      const demo = backdropDemo(target, [
        ...(v.loading ? ([['loading', true]] as const) : []),
      ]);
      const doc = target.ownerDocument;
      const counter = demo.backdrop as unknown as {
        beginLoading(): number;
        endLoading(): number;
      };
      for (const [text, run] of [
        ['Begin request', () => counter.beginLoading()],
        ['End request', () => counter.endLoading()],
      ] as const) {
        const b = doc.createElement('button');
        b.textContent = text;
        b.style.cssText = 'position:relative;z-index:2000';
        b.addEventListener('click', () => run());
        demo.stage.append(b);
      }
      demo.backdrop.addEventListener('war-count-change', (e) => {
        demo.status.textContent = `Pending: ${(e as CustomEvent<{ pending: number }>).detail.pending}`;
      });
    },
  },
  (frame) => backdropSource(frame, '', [['loading', true]]),
);
