import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A14-F05',
  title: 'Status announcements',
  description:
    "Copied, Copy failed, Formatted, Showing original, Wrap on/off and the diagnostics summary are announced politely through the `live-region` controller, one localized message at a time.  **Scenario:** A screen-reader user presses Copy and hears 'SQL copied'.",
  expectedBehavior:
    'Each action adds one entry to the log and to the live region.',
  controls: [],
  code: samples.reference,
  attributes: [
    ['label', 'Generated SQL'],
    ['line-numbers', true],
  ],
});
