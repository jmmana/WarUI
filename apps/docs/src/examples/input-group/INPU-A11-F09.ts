import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A11-F09',
  'Resize and container responsiveness',
  'The layout follows the container without flicker.',
  {
    attributes: [
      ['label', 'Resize me'],
      ['prefix', 'https://'],
      ['action-label', 'Go'],
    ],
    setup: ({ g, stage, el }) => {
      g.block = true;
      g.breakpoint = 300;
      const box = el('div');
      box.style.cssText =
        'resize:horizontal;overflow:auto;inline-size:26rem;border:1px dashed;padding:.5rem';
      box.append(g);
      stage.append(box);
    },
    code: "g.block = true;\ng.breakpoint = 300;\nconst box = el('div');\nbox.style.cssText = 'resize:horizontal;overflow:auto;inline-size:26rem;border:1px dashed;padding:.5rem';\nbox.append(g);\nstage.append(box);",
  },
);
