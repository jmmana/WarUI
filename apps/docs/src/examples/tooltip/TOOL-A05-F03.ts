import {
  integrationDemo,
  integrationExample,
} from '../../lib/tooltip-integration-example.js';
import { check } from '../../lib/tooltip-example.js';

export default integrationExample(
  {
    featureId: 'TOOL-A05-F03',
    title: 'Tips in dialogs and popovers',
    description: 'Keep contextual information inside its active layer.',
    expectedBehavior:
      'Open the dialog and focus the action. Escape closes the tooltip first. A second Escape closes the dialog.',
    controls: [check('top', 'Use the browser tooltip layer')],
    render(target, { top }) {
      const { doc, stage, button, tip } = integrationDemo(target);
      const dialog = doc.createElement('dialog');
      dialog.setAttribute('aria-label', 'Export settings');
      stage.append(dialog);
      const action = button('Export options');
      tip(
        action,
        {
          container: top === true ? 'viewport' : 'local',
          content: 'Choose the export format.',
          openDelay: 0,
        },
        dialog,
      );
      dialog.append(button('Close dialog', () => dialog.close()));
      button('Open dialog', () => dialog.showModal());
    },
  },
  '<button type="button">Export options</button>',
  [
    ['container', 'local'],
    ['content', 'Choose the export format.'],
  ],
  '',
  '<dialog open aria-label="Export settings">{tooltip}</dialog>',
);
