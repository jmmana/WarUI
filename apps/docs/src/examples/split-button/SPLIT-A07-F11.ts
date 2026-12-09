import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A07-F11',
  'Localized confirmation & error messages in action guards',
  'Confirmation and error messages can be written per language.',
  {
    setup: ({ d, log, button, el }) => {
      const text: Record<string, string> = {
        en: 'Discard the draft?',
        es: '¿Descartar el borrador?',
      };
      const use = (lang: string) => {
        d.lang = lang;
        d.items = [
          {
            id: 'discard',
            label: lang === 'es' ? 'Descartar' : 'Discard',
            confirmMessage: text[lang]!,
          },
        ];
        d.confirmAction = (message) => {
          log(message);
          return false;
        };
        void d.show();
      };
      button('English', () => use('en'));
      button('Español', () => use('es'));
    },
    code: "const text: Record<string, string> = { en: 'Discard the draft?', es: '¿Descartar el borrador?' };\nconst use = (lang: string) => {\n  d.lang = lang;\n  d.items = [{ id: 'discard', label: lang === 'es' ? 'Descartar' : 'Discard', confirmMessage: text[lang]! }];\n  d.confirmAction = (message) => { log(message); return false; };\n  void d.show();\n};\nbutton('English', () => use('en'));\nbutton('Español', () => use('es'));",
  },
);
