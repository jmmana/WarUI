import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A07-F02',
    title: 'Translatable strings',
    description:
      'Every built-in label, tooltip and announcement comes from the message catalog (en/es) and can be overridden per button via messages or setMessages().',
    expectedBehavior:
      'Switch language between English, Spanish and a custom French override, then click Copy to see the translated label and tooltip.',
    controls: [
      choice('language', 'Language', 'es', ['en', 'es', 'custom-fr']),
    ],
    render(target, { language }) {
      const lang = String(language);
      const el = copyButton(target, '', [
        ['value', 'npm install @warlockcode/warui'],
        ['locale', lang === 'es' ? 'es-ES' : lang === 'custom-fr' ? 'fr-FR' : 'en-US'],
      ]) as HTMLElement & {
        setMessages?: (catalog: Record<string, string>) => void;
      };
      if (lang === 'custom-fr') {
        el.setMessages?.({
          copy: 'Copier',
          copied: 'Copié dans le presse-papiers !',
        });
      }
    },
  },
  (frame) =>
    copyButtonSource(frame, '', [
      ['value', 'npm install @warlockcode/warui'],
      ['locale', 'es-ES'],
    ]),
);
