import {
  action,
  apply,
  block,
  choice,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A08-F11',
    title: 'Multi-window and iframe support',
    description:
      'A stack adopted into another document keeps rendering with its own styles.',
    expectedBehavior:
      'After adoption the readout reports the new ownerDocument and the stack stays laid out.',
    controls: [choice('gap', 'gap', 'md', ['sm', 'md', 'lg'])],
    render(target, values) {
      const doc = target.ownerDocument;
      const frame = doc.createElement('iframe');
      frame.style.cssText =
        'inline-size:100%;block-size:9rem;border:1px dashed currentColor';
      const el = stack(doc, [], 3);
      apply(el, values, ['gap']);
      const out = readout(doc, 'Owner document: main page');
      target.append(
        frame,
        el,
        action(doc, 'Adopt into Secondary Frame', () => {
          const inner = frame.contentDocument;
          if (!inner) return;
          inner.body.append(inner.adoptNode(el));
          out.textContent = `Owner document: iframe (${el.ownerDocument === inner}); height ${el.getBoundingClientRect().height.toFixed(0)}px`;
        }),
        out,
      );
    },
  },
  (frame) => stackSource(frame, '', [['gap', 'md']]),
);
