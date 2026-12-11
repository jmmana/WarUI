import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A18-F12',
  title: 'Screen-reader behaviour while streaming',
  description:
    "The code body is never a live region. While streaming, nothing is announced per chunk; when the stream ends one polite announcement gives the language and line count ('SQL code, 12 lines').",
  expectedBehavior: 'The log shows a single announcement when the stream ends.',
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
