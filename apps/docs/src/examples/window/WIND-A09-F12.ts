import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A09-F12',
  title: 'Vertical and tall scripts',
  description: 'Vertical writing modes and tall line heights without clipping.',
  expected: 'Choose a writing mode.',
  controls: [
    {
      name: 'mode',
      label: 'Writing mode',
      type: 'select',
      default: 'vertical-rl',
      options: [
        { value: 'horizontal-tb', label: 'Horizontal' },
        { value: 'vertical-rl', label: 'Vertical right to left' },
      ],
    },
  ],
  windows: [
    {
      heading: '縦書き',
      width: '300',
      height: '280',
      content:
        '<p style="line-height:2">日本語の本文です。<br>ภาษาไทยมีวรรณยุกต์</p>',
    },
  ],
  setup: ({ win, values }) => {
    win.writingMode = values.mode as 'vertical-rl';
  },
});
