import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A19-F02',
  title: 'React adapter',
  description:
    'A React wrapper generated from the manifest exposes typed props, function props (`highlighter`, `validator`, `identifierInfo`) passed as properties rather than attributes, and every event as an `on...` callback. Children map to slots.',
  expectedBehavior:
    'Props update the element without remounting; callbacks fire with typed payloads.',
  controls: [],
  code: samples.reference,
  attributes: [],
});
