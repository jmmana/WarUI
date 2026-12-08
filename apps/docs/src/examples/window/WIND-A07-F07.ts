import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A07-F07',
  title: 'Pointer-free alternatives',
  description:
    'Title bar buttons start keyboard move and resize modes with spoken instructions.',
  expected: 'Use only the keyboard: press Move or Resize, then the arrows.',
  windows: [
    {
      keyboardMove: true,
      buttons: 'move resize minimize maximize close',
      width: '340',
    },
  ],
});
