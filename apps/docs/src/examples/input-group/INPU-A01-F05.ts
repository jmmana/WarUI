import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A01-F05',
  'Shared border and focus ring',
  'The whole group, not one control, shows the focus ring.',
  {
    attributes: [
      ['label', 'Amount'],
      ['prefix', '$'],
    ],
    setup: ({ g, button }) => {
      for (const ring of ['group', 'control', 'none'] as const)
        button(`ring: ${ring}`, () => (g.focusRing = ring));
      button('Focus', () => g.focus());
    },
    code: "for (const ring of ['group', 'control', 'none'] as const) button(`ring: ${ring}`, () => (g.focusRing = ring));\nbutton('Focus', () => g.focus());",
  },
);
