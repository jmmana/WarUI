import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A09-F02',
  "Built-in localized labels",
  "Labels in English, Spanish, French, Arabic and Japanese, with overrides.",
  {
    props: {},
    run: async ({ s, u, q }) => {
      const label = () => q('.play-button').getAttribute('aria-label');
      for (const [locale, text] of [['es', 'Reproducir'], ['fr', 'Lire'], ['ja', '再生'], ['ar', 'تشغيل'], ['xx', 'Play']] as const) {
        s.locale = locale;
        await u();
      }
      s.locale = 'es';
      s.messages = { play: 'Dale' };
      await u();
    },
    code: "const label = () => q('.play-button').getAttribute('aria-label');\nfor (const [locale, text] of [['es', 'Reproducir'], ['fr', 'Lire'], ['ja', '\u518d\u751f'], ['ar', '\u062a\u0634\u063a\u064a\u0644'], ['xx', 'Play']] as const) {\n  s.locale = locale;\n  await u();\n}\ns.locale = 'es';\ns.messages = { play: 'Dale' };\nawait u();",
  },
);
