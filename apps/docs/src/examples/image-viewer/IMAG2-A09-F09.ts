import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A09-F09',
  'Currency and unit localisation',
  'currency, unit and unit-system format amounts and measures.',
  {
    setup: ({ s, log, button }) => {
      button('Format', () => {
        s.currency = 'EUR';
        log(s.format(12.5));
        s.currency = '';
        s.unit = 'kilometer';
        log(s.format(10));
        s.unitSystem = 'imperial';
        log(s.format(10));
        s.unitSystem = 'metric';
      });
    },
    code: "button('Format', () => { s.currency = 'EUR'; log(s.format(12.5)); s.currency = ''; s.unit = 'kilometer'; log(s.format(10)); s.unitSystem = 'imperial'; log(s.format(10)); s.unitSystem = 'metric'; });",
  },
);
