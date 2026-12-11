import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A12-F01',
  title: 'Text-only rendering guarantee',
  description:
    'Everything the viewer shows from outside (code, tokens, labels, file names, diagnostic messages, tooltips, annotations) becomes DOM text through Lit bindings. The codebase of the component and of its core modules contains no `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write` or `unsafeHTML`, and a lint rule enforces it.',
  expectedBehavior:
    'The text appears literally, entities are not decoded, and a script-execution counter stays at zero.',
  controls: [],
  code: samples.hostile,
  attributes: [['line-numbers', true]],
});
