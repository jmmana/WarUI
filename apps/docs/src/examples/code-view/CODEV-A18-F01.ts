import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A18-F01',
  title: 'Streaming state and append API',
  description:
    '`streaming` marks the code as still arriving. `append(text)` adds a chunk, `endStream({status})` finishes with `complete`, `stopped` or `error`, and `code` always reflects the text received so far.',
  expectedBehavior:
    'Text grows chunk by chunk; ending the stream fires the event once with the status.',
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
