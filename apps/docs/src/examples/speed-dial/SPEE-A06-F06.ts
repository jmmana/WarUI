import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A06-F06',
  'Color / intent variants (color="primary" | "secondary" | "neutral" | "accent")',
  'color picks the intent of the trigger.',
  {
    setup: ({ d, make }) => {
      for (const color of [
        'primary',
        'secondary',
        'surface',
        'tonal',
      ] as const) {
        const node = make({ label: color, icon: '+' });
        node.color = color;
        node.actions = d.actions;
      }
    },
    code: "for (const color of ['primary', 'secondary', 'surface', 'tonal'] as const) {\n  const node = make({ label: color, icon: '+' });\n  node.color = color;\n  node.actions = d.actions;\n}",
  },
);
