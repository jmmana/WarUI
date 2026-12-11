import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A13-F13',
  title: 'RTL-safe chrome with LTR code',
  description:
    'On `dir=rtl` pages the header, actions and status mirror, while the code body is always `dir=ltr` and bidi-isolated. The gutter stays on the left side of the code, as in editors.',
  expectedBehavior:
    'Header elements mirror; code, gutter and diagnostics keep their LTR positions.',
  controls: [],
  code: samples.reference,
  attributes: [['label', 'Themed SQL']],
});
