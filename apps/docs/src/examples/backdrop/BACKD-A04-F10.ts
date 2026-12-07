import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A04-F10',
    title: 'Events and imperative API',
    description:
      'war-click, war-show, war-shown, war-hide and war-hidden carry typed payloads; show(), hide() and toggle() are safe before mounting.',
    expectedBehavior: 'The status line follows every event.',
    controls: [check('dismiss', 'Dismiss on click', true)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ['open', true],
        ...(v.dismiss ? ([['dismiss-on-click', true]] as const) : []),
      ]);
      demo.backdrop.addEventListener('war-click', (e) => {
        const d = (e as CustomEvent<{ target: string }>).detail;
        demo.status.textContent = `war-click on ${d.target}`;
      });
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['dismiss-on-click', true],
    ]),
);
