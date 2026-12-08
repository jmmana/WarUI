import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A04-F03',
  title: 'Borders, shadows and elevation',
  description:
    'Border, radius and shadow come from tokens; the active window is higher.',
  expected: 'Click each window to move the elevation; apply the tokens.',
  windows: [
    { heading: 'One', x: '20', y: '20' },
    { heading: 'Two', x: '200', y: '80' },
  ],
  setup: ({ wins, button }) => {
    button('Apply tokens', () => {
      for (const win of wins) {
        win.style.setProperty('--war-window-radius', '18px');
        win.style.setProperty('--war-window-border-width', '3px');
        win.style.setProperty(
          '--war-window-shadow-active',
          '10px 10px 0 currentColor',
        );
      }
    });
  },
});
