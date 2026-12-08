import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A02-F04',
  'Highlight shapes and padding',
  'The highlight can be a rounded rectangle, a circle or a custom path, with a pulse.',
  {
    setup: ({ s, button, show }) => {
      show();
      button('Circle', () => {
        s.shape = 'circle';
      });
      button('Custom diamond', () => {
        s.steps = s.steps.map((step) => ({
          ...step,
          shape: 'path' as const,
          path: 'M50 -40L140 50L50 140L-40 50Z',
        }));
      });
      button('Rounded rectangle', () => {
        s.shape = 'rect';
        s.spotlightRadius = 20;
      });
      button('Pulse', () => (s.pulse = !s.pulse));
    },
    code: "show();\nbutton('Circle', () => { s.shape = 'circle'; });\nbutton('Custom diamond', () => { s.steps = s.steps.map((step) => ({ ...step, shape: 'path' as const, path: 'M50 -40L140 50L50 140L-40 50Z' })); });\nbutton('Rounded rectangle', () => { s.shape = 'rect'; s.spotlightRadius = 20; });\nbutton('Pulse', () => (s.pulse = !s.pulse));",
  },
);
