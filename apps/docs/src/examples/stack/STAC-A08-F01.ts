import {
  apply,
  choice,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A08-F01',
    title: 'Standard custom element and tag registration',
    description:
      'The stack is a plain custom element: declarative markup and document.createElement give the same element.',
    expectedBehavior:
      'Both stacks lay out the same way and report the same constructor.',
    controls: [
      choice('gap', 'gap', 'md', ['sm', 'md', 'lg']),
      choice('axis', 'axis', 'column', ['column', 'row']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const declared = doc.createElement('div');
      declared.innerHTML =
        '<war-stack><div>Declared 1</div><div>Declared 2</div></war-stack>';
      const imperative = stack(doc, [], 2, ['Created 1', 'Created 2']);
      const first = declared.firstElementChild as HTMLElement;
      apply(first, values, ['gap', 'axis']);
      apply(imperative, values, ['gap', 'axis']);
      const out = readout(
        doc,
        `same constructor: ${first.constructor === imperative.constructor}; defined: ${Boolean(customElements.get('war-stack'))}`,
      );
      target.append(declared, imperative, out);
    },
  },
  (frame) => stackSource(frame, '', [['gap', 'md']]),
);
