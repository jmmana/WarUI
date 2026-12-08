import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A09-F05',
  title: 'Per-instance direction override',
  description:
    'dir accepts ltr, rtl or auto (first strong character) and emits war-direction-change.',
  expectedBehavior: 'The auto button reads right to left.',
  markup: `<war-button dir="rtl">Save</war-button><war-button dir="auto">שמור</war-button>`,
});
