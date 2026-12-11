import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A12-F03',
  title: 'Trusted Types compatibility',
  description:
    "The viewer works in pages that enforce `require-trusted-types-for 'script'` without registering any Trusted Types policy, because it never assigns strings to HTML, script or URL sinks.  **Scenario:** An enterprise app that enforces Trusted Types embeds the chat with code blocks and gets no Trusted Types violations.",
  expectedBehavior: 'Every feature works; the violation log stays empty.',
  controls: [],
  code: samples.hostile,
  attributes: [['line-numbers', true]],
});
