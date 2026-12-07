import {
  action,
  apply,
  check,
  choice,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A09-F10',
    title: 'Cross-browser verification',
    description:
      'The panel detects the capabilities the stack relies on and checks a live layout and focus result.',
    expectedBehavior:
      'Every capability reads yes and the layout and focus checks pass.',
    controls: [
      choice('axis', 'axis', 'row', ['row', 'column']),
      check('wrap', 'wrap', true),
      check('divider', 'divider', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = stack(doc, [], 0);
      apply(el, values, ['axis', 'wrap', 'divider']);
      for (const label of ['One', 'Two', 'Three'])
        el.append(action(doc, label, () => {}));
      const out = readout(doc);
      out.style.whiteSpace = 'pre-wrap';
      target.append(el, out);
      void el.updateComplete.then(() => {
        (el.querySelector('button') as HTMLElement).focus();
        const caps: [string, boolean][] = [
          ['custom elements', 'customElements' in window],
          ['shadow DOM', 'attachShadow' in Element.prototype],
          ['adoptedStyleSheets', 'adoptedStyleSheets' in Document.prototype],
          ['ResizeObserver', 'ResizeObserver' in window],
          ['flex gap', CSS.supports('gap', '1px')],
          [':focus-visible', CSS.supports('selector(:focus-visible)')],
          ['layout', el.getBoundingClientRect().height > 0],
          ['focus', doc.activeElement?.textContent === 'One'],
        ];
        out.textContent = caps
          .map(([n, ok]) => `${ok ? 'yes' : 'NO '} ${n}`)
          .join('\n');
      });
    },
  },
  (frame) => stackSource(frame, '', [['gap', 'md']]),
);
