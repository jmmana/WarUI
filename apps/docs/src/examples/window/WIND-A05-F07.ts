import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A05-F07',
  title: 'Embedded frames',
  description:
    'An allowed page loads in a sandboxed frame with loading and error states; other origins are refused.',
  expected: 'The first window loads this site; the second is refused.',
  attributes: [
    ['src', '/'],
    ['sandbox', ''],
  ],
  events: ['war-frame-load'],
  windows: [
    {
      heading: 'Same origin',
      src: 'about:blank',
      sandbox: '',
      x: '10',
      y: '10',
    },
    {
      heading: 'Foreign origin',
      src: 'https://example.invalid/',
      x: '290',
      y: '10',
    },
  ],
});
