import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A09-F11',
  "Localized shortcut sheet",
  "Shortcut descriptions follow the language and the modifier follows the platform.",
  {
    props: { showShortcutsHelp: true },
    run: async ({ s, u }) => {
      s.locale = 'es';
      await u();
      Object.defineProperty(navigator, 'platform', { value: 'MacIntel', configurable: true });
      s.requestUpdate();
      await u();
      Object.defineProperty(navigator, 'platform', { value: 'Win32', configurable: true });
      s.requestUpdate();
      await u();
      Reflect.deleteProperty(navigator, 'platform');
    },
    code: "s.locale = 'es';\nawait u();\nObject.defineProperty(navigator, 'platform', { value: 'MacIntel', configurable: true });\ns.requestUpdate();\nawait u();\nObject.defineProperty(navigator, 'platform', { value: 'Win32', configurable: true });\ns.requestUpdate();\nawait u();\nReflect.deleteProperty(navigator, 'platform');",
  },
);
