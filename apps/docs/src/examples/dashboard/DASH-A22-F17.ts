import { liveLanguage } from '../../lib/dashboard-language-example.js';

export default liveLanguage(
  'DASH-A22-F17',
  'Sizes in the digits of the locale',
  'Resize a panel: the mark and the announcement use the same numbers.',
  {
    code: "{ sizeIndicator: { unit: 'percent' } }",
    options: () => ({ sizeIndicator: true }),
    setup({ language, select, log, s }) {
      select('Locale', ['en', 'de', 'ar-EG', 'hi-IN', 'fa'], 'en', (value) =>
        language.setLocale(value),
      );
      select('Unit', ['cells', 'px', 'percent'], 'cells', (value) =>
        language.setOptions({ sizeIndicator: { unit: value as 'px' } }),
      );
      select('Numbering system', ['', 'latn', 'arab', 'deva'], '', (value) =>
        language.setOptions({ numberingSystem: value }),
      );
      s.addEventListener('war-announcement', (event) =>
        log((event as CustomEvent<{ message: string }>).detail.message),
      );
    },
  },
);
