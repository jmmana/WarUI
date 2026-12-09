import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A08-F09',
  title:
    'Shadow DOM style encapsulation with Constructable Stylesheets (adoptedStyleSheets)',
  expected: 'Two sheets share one constructed stylesheet and add no style tag.',
  inside: [
    [
      'Inspect stylesheets',
      (s, k) => {
        const other = k.doc.createElement('war-bottom-sheet');
        k.stage.append(other);
        void other.updateComplete.then(() => {
          k.log(
            `shared: ${other.shadowRoot?.adoptedStyleSheets[1] === s.shadowRoot?.adoptedStyleSheets[1]}, style tags: ${s.shadowRoot?.querySelectorAll('style').length}`,
          );
          other.remove();
        });
      },
    ],
  ],
});
