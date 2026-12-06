import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { check, choice, demo } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A07-F09',
    title: 'High contrast and forced colours',
    description:
      'Keep borders, focus and categories visible with system colours.',
    expectedBehavior:
      'Switch the preview and pick a type. Borders and focus use system colours and the type is shown by icon and label, not colour alone.',
    controls: [
      choice('type', 'Type', 'warning', [
        'info',
        'success',
        'warning',
        'error',
      ]),
      check('preview', 'Preview high contrast', true),
    ],
    render(target, { type, preview }) {
      const { button, stage, tip } = demo(target);
      const tooltip = tip(button('Publish'), {
        type: ['info', 'success', 'warning', 'error'].includes(String(type))
          ? (type as 'info' | 'success' | 'warning' | 'error')
          : 'warning',
        content: 'Publishing replaces the live version.',
        open: true,
      });
      if (preview === true) {
        stage.style.filter = 'grayscale(1) contrast(1.4)';
        tooltip.style.setProperty('--war-tooltip-border-width', '2px');
      }
    },
  },
  '<button type="button">Publish</button>',
  [
    ['type', 'warning'],
    ['content', 'Publishing replaces the live version.'],
  ],
);
