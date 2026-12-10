import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A19-F01',
  title: 'Custom element and manifest',
  description:
    '`war-code-view` is registered once by the package and described in the Custom Elements Manifest with every property, attribute, method, event, slot, CSS part and custom property. The manifest is the single source for the generated wrappers and the API reference.',
  expectedBehavior:
    'Changing an attribute updates the viewer; the manifest panel lists the same members the reference documents.',
  controls: [],
  code: samples.reference,
  attributes: [],
});
