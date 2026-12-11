import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A18-F02',
  title: 'Incremental tokenization',
  description:
    'Each append re-tokenizes only from the start of the last line whose saved state is still valid. The cost per frame depends on the size of the new text, not on the total length, thanks to the resumable line state of CODEV-A02-F02.',
  expectedBehavior:
    'Tokenized lines per frame stay flat as the document grows.',
  controls: [],
  code: samples.reference,
  attributes: [],
  async configure(view) {
    view.code = '';
    for (const chunk of [
      'SELECT id, ',
      'name FROM cli',
      'entes WHERE ',
      "plan = 'pro'",
    ]) {
      view.append(chunk);
      await new Promise((resolve) => setTimeout(resolve, 120));
    }
    view.endStream();
  },
});
