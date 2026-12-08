import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A01-F06',
  'Dismiss on outside click / outside pointer-down (closeOnOutsideClick)',
  'A pointer press outside closes the dial unless closeOnOutsideClick is off.',
  {
    setup: ({ d, log, button }) => {
      button('Toggle closeOnOutsideClick', () => {
        d.closeOnOutsideClick = !d.closeOnOutsideClick;
        log(`closeOnOutsideClick: ${d.closeOnOutsideClick}`);
      });
    },
    code: "button('Toggle closeOnOutsideClick', () => { d.closeOnOutsideClick = !d.closeOnOutsideClick; log(`closeOnOutsideClick: ${d.closeOnOutsideClick}`); });",
  },
);
