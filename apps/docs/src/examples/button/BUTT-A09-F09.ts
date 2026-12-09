import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A09-F09',
  title: 'Per-instance locale override',
  description: 'locale sets lang on the button and can derive direction.',
  expectedBehavior: 'The Arabic button is right to left with lang ar-EG.',
  markup: `<war-button locale="ar-EG" auto-dir-from-locale>حفظ</war-button>`,
});
