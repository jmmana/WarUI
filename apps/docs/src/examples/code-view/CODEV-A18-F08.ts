import {
  codeViewExample,
  logEvents,
  samples,
} from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A18-F08',
  title: 'Formatting and validation deferred to the end',
  description:
    'While streaming, the Format action and validation are disabled with a tooltip explaining why. When the stream ends, formatting runs once if `formatted` is on, and validation runs once if configured.',
  expectedBehavior:
    'The text stays as received during the stream; one format and one validation happen at the end.',
  controls: [],
  code: samples.reference,
  attributes: [],
  async configure(view, target) {
    logEvents(
      view,
      target,
      ['war-code-view-stream-end', 'war-code-view-format-change'],
      (n, d) =>
        `${n.replace('war-code-view-', '')}: ${JSON.stringify(d).slice(0, 80)}`,
    );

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
