import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A18-F04',
  title: 'Stable DOM without flicker',
  description:
    "Completed lines keep their DOM nodes across appends, so the user's selection, focus, hover tooltips and screen-reader position survive while the code keeps arriving. Only the last line and new lines are rendered.",
  expectedBehavior:
    'The selection stays intact; the overlay shows completed lines are never re-created.',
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
