import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A06-F06',
    title: 'State attributes for styling',
    description:
      'The host reflects data-state, data-scope, data-loading, data-failed, data-succeeded, data-modal, data-empty, data-hovered and data-focused.',
    expectedBehavior: 'The readout lists the attributes as the layer changes.',
    controls: [check('modal', 'Modal', true)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['message', 'Saving'],
        ['progress', '45'],
        ...(v.modal ? ([['modal', true]] as const) : []),
      ]);
      void doc;
      const out = doc.createElement('output');
      out.style.display = 'block';
      const show = (): void => {
        out.textContent = demo.backdrop
          .getAttributeNames()
          .filter((n) => n.startsWith('data-'))
          .join(' ');
      };
      setInterval(show, 400);
      demo.stage.append(out);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['loading', true],
      ['message', 'Saving'],
      ['progress', '45'],
      ['modal', true],
    ]),
);
