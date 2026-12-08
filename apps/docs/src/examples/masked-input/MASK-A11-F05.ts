import { maskedDemo } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A11-F05',
  'Many instances on one page',
  'Two hundred fields share one style sheet and one preset table.',
  {
    fields: [[['mask', '999']]],
    buttons: [
      [
        'Add 200 fields',
        ([f]) => {
          const box = f!.ownerDocument.createElement('div');
          box.style.cssText = 'max-height:12rem;overflow:auto';
          for (let i = 0; i < 200; i++) {
            const x = f!.ownerDocument.createElement('war-masked-input');
            x.label = `Field ${i + 1}`;
            x.mask = '999';
            box.append(x);
          }
          f!.after(box);
          return `fields=${box.children.length}`;
        },
      ],
    ],
    check: {
      run: async (f, lib) => {
        const other = new lib.WarMaskedInput();
        other.label = 'b';
        document.body.append(other);
        await other.updateComplete;
        return `shared=${other.shadowRoot!.adoptedStyleSheets?.[0] === f[0]!.shadowRoot!.adoptedStyleSheets?.[0]}`;
      },
      expect: 'shared=true',
    },
  },
);
