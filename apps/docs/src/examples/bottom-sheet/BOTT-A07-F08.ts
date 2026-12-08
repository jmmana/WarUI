import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A07-F08',
  title:
    'Windows High Contrast (forced-colors: active) surface, drag handle & border adaptation',
  expected:
    'In forced-colors mode the surface and grip get a CanvasText border and focus uses Highlight.',
  props: { snapPoints: 'half:55%,full:90%' },
  inside: [
    [
      'Report mode',
      (_s, k) =>
        k.log(
          `forced-colors=${k.doc.defaultView!.matchMedia('(forced-colors: active)').matches}`,
        ),
    ],
  ],
});
