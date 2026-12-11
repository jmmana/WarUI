import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A12-F06',
  title: 'Input size caps',
  description:
    "`maxChars` and `maxLines` cap what is rendered (generous defaults, documented). Beyond the cap the viewer shows the first part, a localized notice ('Showing 5,000 of 120,000 lines') and a 'Show all' action that switches to virtualized rendering (CODEV-A20-F01); copy and download always use the full text and `war-code-view-truncated` fires.",
  expectedBehavior:
    'Large inputs render instantly with a notice; Show all switches to virtualized rendering.',
  controls: [],
  code: samples.hostile,
  attributes: [['max-length', '80']],
});
