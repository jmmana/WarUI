import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A09-F20',
  'Vertical Writing Mode Support (CJK / Mongolian)',
  'writing-mode="vertical-rl" sets labels vertically.',
  {
    setup: ({ s, button }) => {
      s.updateStep('cart', { label: '買い物かご' });
      button('Vertical writing', () => {
        s.writingMode = 'vertical-rl';
      });
      button('Horizontal', () => {
        s.writingMode = 'horizontal-tb';
      });
    },
    code: "s.updateStep('cart', { label: '買い物かご' });\nbutton('Vertical writing', () => { s.writingMode = 'vertical-rl'; });\nbutton('Horizontal', () => { s.writingMode = 'horizontal-tb'; });",
  },
);
