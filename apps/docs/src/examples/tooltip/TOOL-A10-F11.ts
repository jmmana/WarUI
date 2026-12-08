import { integrationExample } from '../../lib/tooltip-integration-example.js';
import { check, demo } from '../../lib/tooltip-example.js';

export default integrationExample(
  {
    featureId: 'TOOL-A10-F11',
    title: 'Lazy loading and bundlers',
    description:
      'The tooltip loads with import() and keeps side effects limited to its element.',
    expectedBehavior:
      'Toggle the features: the readout shows which modules are requested.',
    controls: [check('guide', 'Include the guide', false)],
    render(target, { guide }) {
      const { stage, button, tip, output } = demo(target);
      const log = output('Log: waiting');
      const modules = [
        'war-tooltip',
        ...(guide === true ? ['war-tooltip-guide'] : []),
      ];
      tip(button('Lazy trigger'), {
        content: 'Loaded on demand',
        openDelay: 0,
      });
      log.textContent = `import() requests: ${modules.join(', ')} (${modules.length} module${modules.length > 1 ? 's' : ''})`;
    },
  },
  '<button type="button">Trigger</button>',
  [['content', 'Tooltip text']],
  "await import('@warlockcode/warui-components/tooltip');",
);
