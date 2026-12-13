import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A11-F21',
  title: 'Accessibility contrast audit in the theme builder',
  description:
    'The theme builder continuously checks every foreground and background pair, plus the focus ring, the border-to-backdrop pair and the target sizes the tokens produce. It flags WCAG failures before a theme ships, which keeps custom themes accessible by default.',
  expected:
    'The audit panel lists each failing pair with its ratio, threshold and affected slot. Applying a fix adjusts the token and the issue clears. The same results come from the CLI.',
});
