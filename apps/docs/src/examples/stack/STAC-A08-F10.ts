import {
  check,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A08-F10',
    title: 'Tree-shakeable ESM subpaths',
    description:
      'The stack is imported as a single module; importing it registers only its own element.',
    expectedBehavior:
      'The panel lists the import and the custom elements registered by it.',
    controls: [check('breakdown', 'Show import', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const out = readout(
        doc,
        values['breakdown'] === true
          ? "import '@warlockcode/warui/stack';  // registers <war-stack> only\nregistered: " +
              ['war-stack', 'war-stack-group']
                .map((tag) => `${tag}=${Boolean(customElements.get(tag))}`)
                .join(', ')
          : 'Hidden',
      );
      out.style.whiteSpace = 'pre-wrap';
      target.append(stack(doc, [], 2), out);
    },
  },
  (frame) => stackSource(frame, '', [['gap', 'md']]),
);
