import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A07-F20',
  title: 'Swipe release settles by velocity',
  description:
    'velocity-settle derives the remaining animation time from the release velocity: a fast flick finishes quickly, a slow drag takes longer.',
  expected:
    'Drag the panel down and release. The war-settle event logs the chosen duration (80 to 400 ms) and the velocity; fast releases close, slow short ones return.',
  attributes: [
    ['placement', 'bottom'],
    ['swipe-to-close', true],
    ['velocity-settle', true],
  ],
  controls: [
    {
      name: 'swipe-threshold',
      label: 'Swipe threshold',
      type: 'select',
      default: '0.5',
      options: [
        { value: '0.25', label: '0.25' },
        { value: '0.5', label: '0.5' },
        { value: '0.75', label: '0.75' },
      ],
    },
  ],
  setup: (drawer, log) =>
    drawer.addEventListener('war-settle', (event) => {
      const { duration, velocity } = (
        event as CustomEvent<{ duration: number; velocity: number }>
      ).detail;
      log(`settle ${duration} ms at ${velocity.toFixed(2)} px/ms`);
    }),
});
