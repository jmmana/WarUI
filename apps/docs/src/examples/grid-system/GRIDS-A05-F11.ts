import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A05-F11',
  'Touch and magnification',
  'Keeps targets large enough for fingers, works at four times zoom and with large text, and avoids layouts that need horizontal scrolling for a single view. Spacing prevents accidental activation.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Large touch targets', () => {
        s.touchTargets = 'large';
        log('targets are at least 44px');
      });
      for (const size of ['sm', 'md', 'lg'] as const)
        button(`size ${size}`, () => {
          s.size = size;
          log('size ' + size);
        });
      button('Font scale 1.5', () => {
        s.fontScale = 1.5;
      });
    },
    code: "button('Large touch targets', () => { s.touchTargets = 'large'; log('targets are at least 44px'); });\nfor (const size of ['sm', 'md', 'lg'] as const) button(`size ${size}`, () => { s.size = size; log('size ' + size); });\nbutton('Font scale 1.5', () => { s.fontScale = 1.5; });",
  },
);
