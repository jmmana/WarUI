import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A15-F03',
  title: 'Header slots',
  description:
    "`header-start`, `header-end` and `actions` slots take host content (badges, buttons, menus) placed around the built-in elements, keeping their own styles.  **Scenario:** AskYourData adds a 'Run in sandbox' button and a row-count badge to the header.",
  expectedBehavior:
    'Content appears in the documented position and keeps its own styles.',
  controls: [],
  code: samples.oneLine,
  attributes: [['format-toggle', true]],
});
