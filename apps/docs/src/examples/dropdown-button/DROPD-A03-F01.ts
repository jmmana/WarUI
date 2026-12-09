import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A03-F01',
  'Placement options',
  'placement and offset move the menu around the button.',
  {
    setup: ({ d, button }) => {
      d.style.margin = '6rem auto';
      for (const placement of [
        'bottom-start',
        'top-end',
        'right-start',
        'left-start',
      ] as const)
        button(placement, () => {
          d.placement = placement;
          void d.show();
        });
      button('offset 16', () => {
        d.offset = 16;
        void d.show();
      });
    },
    code: "d.style.margin = '6rem auto';\nfor (const placement of ['bottom-start', 'top-end', 'right-start', 'left-start'] as const)\n  button(placement, () => { d.placement = placement; void d.show(); });\nbutton('offset 16', () => { d.offset = 16; void d.show(); });",
  },
);
