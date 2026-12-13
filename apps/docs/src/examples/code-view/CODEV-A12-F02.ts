import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A12-F02',
  title: 'Strict CSP compatibility',
  description:
    "The viewer works under a strict Content Security Policy without `'unsafe-inline'` in `style-src` and without `'unsafe-eval'` in `script-src`: styles come from adopted (constructable) stylesheets, token colours are classes mapped to custom properties, and no `style` attribute or inline `<style>` is ever written.  **Scenario:** A bank deploys AskYourData with `style-src 'self'` and `script-src 'self'`; code blocks render with full colours and no CSP violation reports.",
  expectedBehavior: 'All features render; the violation counter stays at zero.',
  controls: [],
  code: samples.hostile,
  attributes: [['line-numbers', true]],
});
