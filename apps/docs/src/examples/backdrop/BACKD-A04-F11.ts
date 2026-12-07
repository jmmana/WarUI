import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A04-F11',
    title: 'Analytics-free hooks',
    description:
      'war-use reports { kind, cause, at } as plain data after show, hide and click; the library sends nothing anywhere.',
    expectedBehavior:
      'Each interaction shows the plain payload the host receives.',
    controls: [check('dismiss', 'Dismiss on click', true)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ['open', true],
        ...(v.dismiss ? ([['dismiss-on-click', true]] as const) : []),
      ]);
      demo.backdrop.addEventListener('war-use', (e) => {
        demo.status.textContent = JSON.stringify((e as CustomEvent).detail);
      });
    },
  },
  (frame) => backdropSource(frame, '', [['open', true]]),
);
