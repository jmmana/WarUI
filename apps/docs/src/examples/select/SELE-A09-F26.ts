import { selectRenderLabel } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A09-F26',
  'Safe rendering and HTML sanitization policy',
  'Labels render as text unless HTML and a sanitizer are opted in.',
  {
    attributes: [['label', 'Safe rendering and HTML sanitization policy']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify([
        selectRenderLabel('<img src=x onerror=alert(1)>'),
        selectRenderLabel('<b>ok</b>', { html: true }),
      ]),
  },
);
