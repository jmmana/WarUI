import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A13-F05',
  title: 'Contrast verification in CI',
  description:
    'An automated test resolves every token colour of each shipped palette and checks it against the code background and the highlighted-line background. Every token, including `comment` and `punctuation`, needs at least 4.5:1, so comments are never low-contrast.',
  expectedBehavior: 'Every row shows a ratio of at least 4.5:1 and passes.',
  controls: [],
  code: samples.reference,
  attributes: [['label', 'Themed SQL']],
});
