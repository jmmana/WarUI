import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A18-F05',
  title: 'Frame-batched rendering',
  description:
    'Appends are queued and rendered at most once per animation frame, so hundreds of small chunks per second do not cause hundreds of renders.  **Scenario:** A fast model emits one character per chunk and the page stays responsive.',
  expectedBehavior: 'Render count per second stays at or below the frame rate.',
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
