import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A09-F10',
  title: 'Localized confirmation guard strings when dismissing dirty forms',
  expected:
    'With unsaved changes every dismissal asks first, in the sheet language.',
  props: { dirty: true, locale: 'es' },
  body: (k) => [k.field('Borrador')],
  inside: [
    [
      'Mark clean',
      (s) => {
        s.dirty = false;
      },
    ],
  ],
});
