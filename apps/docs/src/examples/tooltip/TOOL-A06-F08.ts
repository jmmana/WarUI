import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { check, demo, numeric } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A06-F08',
    title: 'Z-index and overlay layers',
    description: 'Show a tooltip over a dialog or keep it in the dialog layer.',
    expectedBehavior:
      'Open the dialog and focus Export. The top layer escapes clipped ancestors. Local mode uses the supplied z-index within the dialog.',
    controls: [
      check('local', 'Use the dialog layer'),
      numeric('layer', 'Local z-index', 1700, 1000, 4000),
    ],
    render(target, { local, layer }) {
      const { doc, stage, button, tip } = demo(target);
      const dialog = doc.createElement('dialog');
      dialog.setAttribute('aria-label', 'Export options');
      const action = button('Export');
      tip(
        action,
        {
          content: 'Choose a destination for the report.',
          zIndex: Number(layer),
          container: local === true ? 'local' : 'viewport',
        },
        dialog,
      );
      dialog.append(button('Close dialog', () => dialog.close()));
      stage.append(
        dialog,
        button('Open dialog', () => dialog.showModal()),
      );
    },
  },
  '<button type="button">Export</button>',
  [
    ['container', 'local'],
    ['content', 'Choose a destination for the report.'],
  ],
  'war-tooltip { --war-tooltip-z-index: 1700; }',
);
