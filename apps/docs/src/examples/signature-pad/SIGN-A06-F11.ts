import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A06-F11',
  'Onboarding hints and tutorials',
  'A first-use hint, skippable and remembered under persist-key.',
  {
    attributes: [
      ['onboarding', true],
      ['persist-key', 'war-demo-hint'],
    ],
    setup: ({ button, make }) => {
      button('Forget and show again', () => {
        localStorage.removeItem('war-demo-hint:hint');
        make({ onboarding: '', 'persist-key': 'war-demo-hint' });
      });
    },
    code: "button('Forget and show again', () => { localStorage.removeItem('war-demo-hint:hint'); make({ onboarding: '', 'persist-key': 'war-demo-hint' }); });",
  },
);
