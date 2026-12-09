import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A09-F04',
  title: 'Inherited direction',
  description: 'Buttons follow the nearest declared direction.',
  expectedBehavior: 'The inner buttons are right to left.',
  markup: `<div dir="rtl"><war-button start-icon="arrow-left" mirror-icons-in-rtl>رجوع</war-button></div>`,
});
