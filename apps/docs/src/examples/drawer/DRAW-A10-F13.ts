import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A10-F13',
  title: 'Bidi-safe title and content isolation',
  description: 'Heading and description use dir="auto".',
  expected: 'The Arabic heading reads right to left inside an LTR drawer.',
  attributes: [
    [
      'heading',
      '\u0625\u0639\u062f\u0627\u062f\u0627\u062a \u0627\u0644\u062d\u0633\u0627\u0628 (v2)',
    ],
    ['description', 'Mixed: \u05e9\u05dc\u05d5\u05dd 123'],
  ],
});
