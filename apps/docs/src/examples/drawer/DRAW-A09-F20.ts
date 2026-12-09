import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A09-F20',
  title: 'Visual viewport and on-screen keyboard',
  description:
    'keyboard-aware limits the panel to the visual viewport (dvh with a fallback), so a focused field stays above the keyboard.',
  expected:
    'The drawer publishes --war-visual-viewport-height and its panel never grows past it; focusing the note field keeps it visible.',
  attributes: [
    ['keyboard-aware', true],
    ['placement', 'bottom'],
  ],
  actions: [
    [
      'Show viewport height',
      (drawer, log) =>
        log(
          drawer.style.getPropertyValue('--war-visual-viewport-height') ||
            'not set',
        ),
    ],
  ],
});
