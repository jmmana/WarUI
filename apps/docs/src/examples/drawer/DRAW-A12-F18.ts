import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A12-F18',
  title: 'Flicker-free hydration of an open drawer',
  description:
    'A drawer rendered with default-open is open from the first paint: no close-then-open flash and no replayed slide. war-hydrated reports when interactivity is ready.',
  expected:
    'The drawer is visible without sliding in; war-hydrated is logged once with open: true. Turn on animate-on-mount to see the slide that is skipped by default.',
  attributes: [
    ['default-open', true],
    ['placement', 'right'],
  ],
  controls: [
    {
      name: 'animate-on-mount',
      label: 'Animate on mount',
      type: 'checkbox',
      default: false,
    },
  ],
});
