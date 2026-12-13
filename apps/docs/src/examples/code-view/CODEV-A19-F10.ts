import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A19-F10',
  title: 'Tree shaking',
  description:
    'Every module is side-effect-free except the element definition entry. Unused languages, the formatter, diff, the schema validator and image export are absent from an application bundle unless imported.',
  expectedBehavior: 'The JSON-only app contains no SQL or formatter code.',
  controls: [],
  code: samples.reference,
  attributes: [],
});
