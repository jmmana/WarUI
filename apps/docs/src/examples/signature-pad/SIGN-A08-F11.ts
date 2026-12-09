import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A08-F11',
  'Scoped theming and inheritance',
  'Tokens on a container theme only the elements inside it.',
  {
    setup: ({ stage, el, make }) => {
      const box = el('div');
      box.style.setProperty('--war-color-border', '#be123c');
      box.style.setProperty('--war-color-primary', '#be123c');
      stage.append(box);
      make().remove();
      const inner = make();
      inner.label = 'Inside the themed box';
      box.append(inner);
    },
    code: "const box = el('div');\nbox.style.setProperty('--war-color-border', '#be123c');\nbox.style.setProperty('--war-color-primary', '#be123c');\nstage.append(box);\nmake().remove();\nconst inner = make();\ninner.label = 'Inside the themed box';\nbox.append(inner);",
  },
);
