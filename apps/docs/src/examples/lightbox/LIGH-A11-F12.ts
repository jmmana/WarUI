import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A11-F12',
  'Visual regression and diagnostics',
  'A gallery of reference states, with timings.',
  {
    setup: async ({ log, button, make }) => {
      const { WarLightbox } = await import('@warlockcode/warui');
      for (const state of WarLightbox.referenceStates)
        button(`State: ${Object.keys(state).join(' + ') || 'default'}`, () => {
          const viewer = make({ mode: 'dock', ...state });
          viewer.open(0);
          setTimeout(() => log(viewer.diagnostics()), 100);
        });
    },
    code: "const { WarLightbox } = await import('@warlockcode/warui');\nfor (const state of WarLightbox.referenceStates) button(`State: ${Object.keys(state).join(' + ') || 'default'}`, () => { const viewer = make({ mode: 'dock', ...state }); viewer.open(0); setTimeout(() => log(viewer.diagnostics()), 100); });",
  },
);
