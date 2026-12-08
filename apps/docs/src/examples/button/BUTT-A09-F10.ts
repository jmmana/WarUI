import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A09-F10',
  title: 'Locale-aware badge count',
  description: 'The badge is formatted with locale and numbering-system.',
  expectedBehavior: 'Arabic digits and German grouping appear.',
  markup: `<war-button badge="12" locale="ar" numbering-system="arab">Inbox</war-button><war-button badge="12000" badge-max="99999" locale="de">Posteingang</war-button>`,
});
