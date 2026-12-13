import { warInPlaceEditorExample } from '../../lib/in-place-editor-example.js';

export default warInPlaceEditorExample(
  'INPL-A09-F08',
  'Locale switching at run time',
  'Changes language, direction and formatting while the component shows data, keeping state and focus and reformatting everything without flicker. Switching is fast.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      Object.assign(s, { type: 'number', value: 1234.5, locale: 'en' });
      await s.updateComplete;
      demo.button('Try it', async () => {
        const locales: string[] = [];
        s.addEventListener('war-localechange', (event) =>
          locales.push(
            (event as CustomEvent<{ locale: string }>).detail.locale,
          ),
        );
        const before = s.displayValue;
        s.locale = 'de';
        await s.updateComplete;
        void before;
        log(JSON.stringify(s.getSnapshot()));
      });
    },
    code: `Object.assign(s, { type: 'number', value: 1234.5, locale: 'en' });
const locales: string[] = [];
s.addEventListener('war-localechange', (event) => locales.push((event as CustomEvent<{ locale: string }>).detail.locale));
const before = s.displayValue;
s.locale = 'de';
await s.updateComplete;`,
  },
);
