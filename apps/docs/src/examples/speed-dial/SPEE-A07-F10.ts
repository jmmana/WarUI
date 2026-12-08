import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A07-F10',
  'Localized ariaLabel updates across locale changes',
  'The accessible name can be replaced per language.',
  {
    setup: async ({ d, log, button }) => {
      const names: Record<string, string> = {
        en: 'Create',
        es: 'Crear',
        fr: 'Créer',
      };
      for (const [lang, name] of Object.entries(names))
        button(lang, async () => {
          d.lang = lang;
          d.label = name;
          await d.updateComplete;
          log(d.describe());
        });
    },
    code: "const names: Record<string, string> = { en: 'Create', es: 'Crear', fr: 'Créer' };\nfor (const [lang, name] of Object.entries(names))\n  button(lang, async () => { d.lang = lang; d.label = name; await d.updateComplete; log(d.describe()); });",
  },
);
