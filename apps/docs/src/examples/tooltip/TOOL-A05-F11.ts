import {
  integrationDemo,
  integrationExample,
} from '../../lib/tooltip-integration-example.js';
import { check } from '../../lib/tooltip-example.js';

export default integrationExample(
  {
    featureId: 'TOOL-A05-F11',
    title: 'Progressive native hints',
    description:
      'Start with native text and enhance it when the component loads.',
    expectedBehavior:
      'Compare enhanced and fallback mode. The enhanced tooltip adopts the native title as its description and removes the duplicate title.',
    controls: [check('enhance', 'Enable enhancement', true)],
    render(target, { enhance }) {
      const { button, tip } = integrationDemo(target);
      const action = button('Report options');
      action.title = 'Use these options to format the report.';
      if (enhance === true) tip(action, { progressive: true, openDelay: 0 });
    },
  },
  '<button type="button" title="Use these options to format the report.">Report options</button>',
  [['progressive', true]],
);
