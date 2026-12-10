import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A11-F01',
  title: 'Style presets: expanded and compact',
  description:
    "Two style presets: `expanded` (the owner's style and the default: one clause per line, items indented below, one item per line) and `compact` (clause keyword and a short item list on one line when it fits `maxLineWidth`, falling back to expanded rules when it does not). Presets are plain option objects that can be spread and overridden.",
  expectedBehavior:
    'Expanded equals the reference text; compact keeps short clauses on one line.',
  controls: [],
  code: samples.oneLine,
  attributes: [
    ['format-toggle', true],
    ['formatted', true],
  ],
});
