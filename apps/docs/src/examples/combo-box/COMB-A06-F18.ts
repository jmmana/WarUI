import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A06-F18',
  'Responsive Popup Mode and Mobile Full-Screen',
  'Below the breakpoint the list takes the whole screen; here the breakpoint is raised so it shows at any width.',
  [
    ['mobile-mode', 'fullscreen'],
    ['mobile-breakpoint', '100000'],
  ],
);
