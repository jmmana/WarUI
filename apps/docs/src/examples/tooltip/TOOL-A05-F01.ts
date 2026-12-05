import {
  integrationDemo,
  integrationExample,
} from '../../lib/tooltip-integration-example.js';
import { check } from '../../lib/tooltip-example.js';

export default integrationExample(
  {
    featureId: 'TOOL-A05-F01',
    title: 'Shared provider and defaults',
    description:
      'Set tooltip defaults for a region and override them on a single tooltip.',
    expectedBehavior:
      'Focus either action, then switch the placement. The first tooltip follows the provider even while open, and the second stays on the right.',
    controls: [check('below', 'Start below', true)],
    render(target, { below }) {
      const { doc, stage, button, tip } = integrationDemo(target);
      const provider = doc.createElement('war-tooltip-provider');
      const inherited = button('Uses provider');
      const overridden = button('Overrides provider');
      let bottom = below === true;
      const update = () => {
        provider.defaults = {
          placement: bottom ? 'bottom' : 'top',
          openDelay: 150,
          background: 'rebeccapurple',
          color: 'white',
        };
      };
      update();
      stage.append(provider);
      tip(inherited, { content: 'Placement from the provider' }, provider);
      tip(
        overridden,
        { content: 'Local right placement', placement: 'right' },
        provider,
      );
      button('Switch provider placement', () => {
        bottom = !bottom;
        update();
      });
    },
  },
  '<button type="button">Action</button>',
  [['content', 'Inherited tooltip defaults']],
  '',
  '<war-tooltip-provider defaults=\'{"placement":"bottom","openDelay":150}\'>{tooltip}</war-tooltip-provider>',
);
