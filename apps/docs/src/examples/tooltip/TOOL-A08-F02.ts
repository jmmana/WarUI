import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { choice, demo } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A08-F02',
    title: 'Light, dark and auto themes',
    description:
      'The bubble ships a light and a dark theme. Auto follows the nearest theme region and then the system, and the switch is pure CSS so nothing flickers.',
    expectedBehavior:
      'Switch the theme. The colours change immediately; auto reports the theme it resolved to.',
    controls: [choice('theme', 'Theme', 'dark', ['auto', 'light', 'dark'])],
    render(target, { theme }) {
      const { button, tip, output } = demo(target);
      const value = theme === 'light' || theme === 'dark' ? theme : 'auto';
      const tooltip = tip(button('Share'), {
        content: 'Anyone with the link can view.',
        theme: value,
        open: true,
      });
      output(`theme="${value}" renders as ${tooltip.resolvedTheme}`);
    },
  },
  '<button type="button">Share</button>',
  [
    ['theme', 'dark'],
    ['content', 'Anyone with the link can view.'],
  ],
);
