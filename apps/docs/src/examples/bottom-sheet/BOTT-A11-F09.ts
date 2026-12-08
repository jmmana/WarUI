import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A11-F09',
  title:
    'Strict Content Security Policy (CSP) compliance (zero inline styles/scripts)',
  expected:
    'No style or script tags: styles are adopted stylesheets and motion is written through CSSOM.',
  props: { snapPoints: 'peek:200px,full:90%' },
  inside: [
    [
      'Audit shadow root',
      (s, k) => {
        const root = s.shadowRoot!;
        k.log(
          `style tags ${root.querySelectorAll('style').length}, scripts ${root.querySelectorAll('script').length}, adopted sheets ${root.adoptedStyleSheets.length}`,
        );
      },
    ],
  ],
});
