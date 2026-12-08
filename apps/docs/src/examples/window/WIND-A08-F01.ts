import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A08-F01',
  title: 'Design tokens',
  description:
    'Colour, radius, border, spacing and elevation come from tokens that cascade from page or element.',
  expected: 'Set tokens on the stage: every window inherits them.',
  windows: [
    { heading: 'One', x: '20', y: '20' },
    { heading: 'Two', x: '240', y: '80' },
  ],
  setup: ({ stage, button }) => {
    button('Theme the stage', () => {
      stage.style.setProperty('--war-window-radius', '0');
      stage.style.setProperty('--war-window-padding', '24px');
      stage.style.setProperty('--war-window-header-background', 'Highlight');
      stage.style.setProperty('--war-window-header-color', 'HighlightText');
    });
    button('Reset', () => {
      stage.style.cssText =
        'position:relative;block-size:26rem;overflow:hidden;border:1px dashed';
    });
  },
});
