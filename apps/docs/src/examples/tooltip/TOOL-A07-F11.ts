import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { check, choice, demo } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A07-F11',
    title: 'Touch and magnification',
    description:
      'Keep tip controls finger-sized and the layout usable at large zoom.',
    expectedBehavior:
      'Change the zoom and size. Controls stay at least 44 pixels and the text wraps without horizontal scrolling.',
    controls: [
      choice('size', 'Size', 'medium', ['small', 'medium', 'large']),
      choice('zoom', 'Zoom', '100', ['100', '200', '400']),
    ],
    render(target, { size, zoom }) {
      const { button, stage, tip } = demo(target);
      stage.style.fontSize = `${Number(zoom) / 100}rem`;
      const action = button('Undo');
      action.slot = 'actions';
      const tooltip = tip(button('Archive'), {
        content: 'Archived items stay searchable for 30 days.',
        interactive: true,
        size: size === 'small' || size === 'large' ? size : 'medium',
        touchTargets: 'comfortable',
        open: true,
      });
      tooltip.append(action);
    },
  },
  '<button type="button">Archive</button>',
  [
    ['interactive', true],
    ['touch-targets', 'comfortable'],
    ['content', 'Archived items stay searchable for 30 days.'],
  ],
);
