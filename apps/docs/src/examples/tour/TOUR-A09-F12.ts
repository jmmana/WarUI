import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A09-F12',
  'Vertical and complex scripts',
  'Vertical writing and tall scripts keep text uncut.',
  {
    setup: ({ s, button, show }) => {
      s.steps = [{ title: '設定の案内', text: 'ขั้นตอนต่อไป — नमस्ते' }];
      show();
      button('Vertical', () => (s.writingMode = 'vertical-rl'));
      button('Horizontal', () => (s.writingMode = 'horizontal-tb'));
      button('Tall line height', () => (s.lineHeight = 2.2));
    },
    code: "s.steps = [{ title: '\u8a2d\u5b9a\u306e\u6848\u5185', text: '\u0e02\u0e31\u0e49\u0e19\u0e15\u0e2d\u0e19\u0e15\u0e48\u0e2d\u0e44\u0e1b \u2014 \u0928\u092e\u0938\u094d\u0924\u0947' }];\nshow();\nbutton('Vertical', () => (s.writingMode = 'vertical-rl'));\nbutton('Horizontal', () => (s.writingMode = 'horizontal-tb'));\nbutton('Tall line height', () => (s.lineHeight = 2.2));",
  },
);
