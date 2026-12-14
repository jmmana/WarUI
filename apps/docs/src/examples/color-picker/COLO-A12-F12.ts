import { renderToStaticPreview } from '@warlockcode/warui';
import {
  colorpickerExample,
  textControl,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

export default colorpickerExample({
  id: 'COLO-A12-F12',
  title: 'SSR/SSG-safe rendering',
  expected:
    'The server output is a swatch with hex text or a CSS-gradient area; the same props always produce identical markup.',
  controls: [
    choice('mode', 'ssrFallback', 'swatch', ['swatch', 'full-css', 'none']),
    textControl('value', 'initial value', 'hsl(210, 70%, 50%)'),
  ],
  setup(e, v, log) {
    e.panels = ['area'];
    const html = renderToStaticPreview({
      value: String(v.value),
      ssrFallback: v.mode as 'swatch' | 'full-css' | 'none',
    });
    log(html || '(no server output)');
  },
});
