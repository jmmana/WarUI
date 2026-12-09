import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A10-F12',
  'Shift to stay on screen',
  'A wide panel near an edge moves back into view.',
  {
    attributes: [['panel-width', 'auto']],
    options: [
      'An option long enough that the panel would overflow a narrow screen',
    ],
    setup: (e) => {
      e.style.marginInlineStart = 'max(0px, 100% - 13rem)';
    },
  },
);
