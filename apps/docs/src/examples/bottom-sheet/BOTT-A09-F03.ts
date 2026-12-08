import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A09-F03',
  title:
    'Locale-aware numeric detent percentages (Intl.NumberFormat) in aria-valuetext',
  expected:
    'The detent percentage is formatted for the locale and numbering system; a bad tag falls back.',
  props: { snapPoints: 'half:50%,full:85%', locale: 'ar' },
  controls: [
    {
      type: 'select',
      name: 'numberingSystem',
      label: 'Numerals',
      default: 'arab',
      options: ['latn', 'arab', 'arabext', 'deva', 'thai'].map((v) => ({
        value: v,
        label: v,
      })),
    },
  ],
  inside: [
    [
      'Report value text',
      (s, k) =>
        k.log(
          `aria-valuetext: ${s.shadowRoot?.querySelector('[part=handle]')?.getAttribute('aria-valuetext')}`,
        ),
    ],
    [
      'Invalid locale',
      (s) => {
        s.locale = 'not a locale!';
      },
    ],
  ],
});
