import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A03-F02',
  title: 'Z-order and layers',
  description:
    'Background, normal and always-on-top layers with forward and back methods.',
  expected: 'The palette stays on top however you click.',
  windows: [
    { heading: 'Background', layer: 'background', x: '10', y: '10' },
    { heading: 'Normal', x: '90', y: '60' },
    { heading: 'Palette', alwaysOnTop: true, x: '170', y: '110' },
  ],
  setup: ({ wins, button }) => {
    button('Normal to back', () => wins[1]!.sendToBack());
    button('Normal forward', () => wins[1]!.bringForward());
    button('Normal to front', () => wins[1]!.bringToFront());
  },
});
