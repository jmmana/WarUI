import {
  warResizableBoxExample,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A02-F01',
  'Aspect-ratio locked resizing (`aspectRatio`)',
  'Locks width-to-height proportions during resizing when `aspectRatio` is provided (such as `"16/9"`, `"4/3"`, `"1/1"`, or a numeric ratio like `1.',
  {
    attributes: [
      ['aspect-ratio', '16/9'],
      ['width', '320'],
      ['height', '180'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Drag the corner', async () => {
        await drag(s, 'se', 80, 10);
        log(
          `16/9 kept: ${size(s)} = ${(s.getWidth() / s.getHeight()).toFixed(2)}`,
        );
      });
      button('Drag the right edge', async () => {
        await drag(s, 'e', -60, 0);
        log(`${size(s)} = ${(s.getWidth() / s.getHeight()).toFixed(2)}`);
      });
      button('4/3', () => {
        s.aspectRatio = '4/3';
        s.setSize(s.getWidth(), s.getHeight());
        log(`4/3: ${size(s)}`);
      });
    },
    code: "button('Drag the corner', async () => { await drag(s, 'se', 80, 10); log(`16/9 kept: ${size(s)} = ${(s.getWidth() / s.getHeight()).toFixed(2)}`); });\nbutton('Drag the right edge', async () => { await drag(s, 'e', -60, 0); log(`${size(s)} = ${(s.getWidth() / s.getHeight()).toFixed(2)}`); });\nbutton('4/3', () => { s.aspectRatio = '4/3'; s.setSize(s.getWidth(), s.getHeight()); log(`4/3: ${size(s)}`); });",
  },
);
