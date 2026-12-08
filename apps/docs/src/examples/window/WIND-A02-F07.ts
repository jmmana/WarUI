import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A02-F07',
  title: 'Drag handles and no-drag regions',
  description: 'Selectors choose what drags the window and what never does.',
  expected:
    'Drag by the grip in the body; the input and the no-drag area do not move it.',
  windows: [
    {
      handle: '.grip',
      cancel: 'input,button,.locked',
      height: '220',
      content:
        '<p class="grip" style="cursor:move;border:1px solid;padding:0.5rem">Drag me</p><input aria-label="Name"><p class="locked">No drag here</p>',
    },
  ],
});
