import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A09-F08',
  title:
    'Localized detent preset labels (snapPointLabels) for screen-reader aria-valuetext',
  expected:
    'Named detents are read by name and missing names fall back to a localized percentage.',
  props: {
    snapPoints: 'peek:200px,half:55%,full:90%',
    snapPointLabels: ['Vista previa', 'Mitad'],
    locale: 'es',
  },
  inside: [
    [
      'Report value text',
      (s, k) =>
        k.log(
          `${s.shadowRoot?.querySelector('[part=handle]')?.getAttribute('aria-valuetext')}`,
        ),
    ],
    [
      'Rename',
      (s) => {
        s.snapPointLabels = ['Resumen', 'Media altura', 'Completa'];
      },
    ],
  ],
});
