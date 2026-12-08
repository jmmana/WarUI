import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A07-F09',
  title:
    'Minimum 4.5:1 / 3:1 WCAG contrast on sheet surface, drag handle & backdrop',
  expected: 'Measure the contrast of text on the surface in both themes.',
  controls: [
    {
      type: 'select',
      name: 'theme',
      label: 'Theme',
      default: 'light',
      options: [
        { value: 'light', label: 'light' },
        { value: 'dark', label: 'dark' },
      ],
    },
  ],
  inside: [
    [
      'Measure contrast',
      (s, k) => {
        const style = getComputedStyle(
          s.shadowRoot!.querySelector('[part=panel]')!,
        );
        const lum = (c: string) => {
          const [r, g, b] = (c.match(/[\d.]+/g) ?? []).slice(0, 3).map((v) => {
            const x = Number(v) / 255;
            return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
        };
        const [hi, lo] = [lum(style.color), lum(style.backgroundColor)].sort(
          (a, b) => b - a,
        );
        k.log(`text ${((hi! + 0.05) / (lo! + 0.05)).toFixed(2)}:1`);
      },
    ],
  ],
});
