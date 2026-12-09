import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A04-F04',
  title: 'Frameless chrome',
  description:
    'The default frame is removed so the host draws its own, while drag and resize keep working.',
  expected: 'Drag by the custom header and resize from the edges.',
  attributes: [['frameless', true]],
  windows: [
    {
      frameless: true,
      resizable: true,
      height: '220',
      handle: '.mine',
      content:
        '<div class="mine" style="cursor:move;border:2px dashed;padding:0.5rem">My own title bar</div><p style="border:1px solid">My own body</p>',
    },
  ],
});
