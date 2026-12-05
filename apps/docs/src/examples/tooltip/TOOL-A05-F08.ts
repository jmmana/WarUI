import { integrationExample } from '../../lib/tooltip-integration-example.js';
import { check, demo } from '../../lib/tooltip-example.js';

export default integrationExample(
  {
    featureId: 'TOOL-A05-F08',
    title: 'Clipboard feedback',
    description: 'Announce transient clipboard confirmation near the action.',
    expectedBehavior:
      'Activate Copy code. The tooltip announces the clipboard result and disappears automatically.',
    controls: [check('fail', 'Simulate a clipboard failure')],
    render(target, { fail }) {
      const { doc, button, tip } = demo(target);
      const action = button('Copy code');
      const feedback = tip(action, { pattern: 'feedback', trigger: 'manual' });
      action.addEventListener('click', () => {
        const write =
          fail === true
            ? Promise.reject(new Error('Clipboard unavailable'))
            : doc.defaultView?.navigator.clipboard?.writeText('REPORT-42');
        if (!write) feedback.showFeedback('Clipboard unavailable');
        else
          void write.then(
            () => feedback.showFeedback(),
            () => feedback.showFeedback('Clipboard unavailable'),
          );
      });
    },
  },
  '<button type="button">Copy code</button>',
  [
    ['pattern', 'feedback'],
    ['trigger', 'manual'],
  ],
  "tip.querySelector('button').onclick = async () => {\n  try { await navigator.clipboard.writeText('REPORT-42'); tip.showFeedback(); }\n  catch { tip.showFeedback('Clipboard unavailable'); }\n};",
);
