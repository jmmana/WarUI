import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A03-F06',
  'Open and close animations',
  'Choose the open animation and its duration.',
  {
    setup: ({ d, button }) => {
      for (const transition of ['none', 'fade', 'scale', 'slide'])
        button(transition, () => {
          d.transition = transition;
          d.duration = 400;
          void d.show();
        });
    },
    code: "for (const transition of ['none', 'fade', 'scale', 'slide'])\n  button(transition, () => { d.transition = transition; d.duration = 400; void d.show(); });",
  },
);
