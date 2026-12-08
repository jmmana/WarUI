import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A09-F04',
  title:
    'Bidirectional text isolation (<bdi>) on dynamic headings & descriptions',
  expected:
    'Mixed-direction titles and descriptions stay in order because each is isolated.',
  props: { heading: 'ملف report (v2).pdf', description: 'المجلد C:/docs (3)' },
  controls: [
    {
      type: 'checkbox',
      name: 'isolateBidi',
      label: 'Isolate with bdi',
      default: true,
    },
  ],
});
