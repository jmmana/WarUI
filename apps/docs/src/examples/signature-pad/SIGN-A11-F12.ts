import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A11-F12',
  'Visual regression and diagnostics',
  'A gallery of reference states for screenshots, and a local diagnostics panel with timings that stays off unless development mode is on.',
  {
    attributes: [['diagnostics-panel', true]],
    setup: async ({ s, log, button, make }) => {
      const { WarSignaturePad, setDevMode } =
        await import('@warlockcode/warui');
      for (const state of WarSignaturePad.referenceStates)
        make({ label: Object.keys(state).join(' + ') || 'default', ...state });
      s.addStroke([
        [60, 130],
        [120, 40],
        [180, 140],
        [260, 70],
        [340, 120],
        [420, 90],
      ]);
      button('diagnostics()', () =>
        log(JSON.stringify(s.diagnostics()).slice(0, 110)),
      );
      button('Development mode on', () => {
        setDevMode(true);
        s.requestUpdate();
      });
      button('Development mode off', () => {
        setDevMode(false);
        s.requestUpdate();
      });
    },
    code: "const { WarSignaturePad, setDevMode } = await import('@warlockcode/warui');\nfor (const state of WarSignaturePad.referenceStates) make(state);\nsetDevMode(true);   // the panel only appears in development mode\nconsole.log(s.diagnostics()); // nothing is sent anywhere",
  },
);
