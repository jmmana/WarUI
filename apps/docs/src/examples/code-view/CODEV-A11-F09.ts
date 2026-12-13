import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A11-F09',
  title: 'Comments preserved and anchored',
  description:
    'Line and block comments are preserved and stay anchored to the code they belong to: a trailing comment stays at the end of the line of the token it followed, a comment on its own line stays on its own line before the token it preceded, and a `--` comment is never moved in a way that would turn code after it into comment text.  **Scenario:** The model explains each part of the query with `--` comments; after formatting every comment still sits next to the clause it explains.',
  expectedBehavior: 'Every comment keeps its position relative to its code.',
  controls: [],
  code: samples.oneLine,
  attributes: [
    ['format-toggle', true],
    ['formatted', true],
  ],
});
