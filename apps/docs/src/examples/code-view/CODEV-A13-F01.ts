import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A13-F01',
  title: 'Token colour design tokens',
  description:
    "Every token category gets one custom property, `--war-code-view-token-<category>`, plus optional `-font-style` and `-font-weight` companions. Their values come from WarUI theme tokens in the component's adopted stylesheet.",
  expectedBehavior:
    'Changing one variable recolours only that category in every instance on the page, without re-tokenizing.',
  controls: [],
  code: samples.reference,
  attributes: [['label', 'Themed SQL']],
});
