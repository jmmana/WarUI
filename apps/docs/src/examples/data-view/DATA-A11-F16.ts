import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';
import { prePaintScript } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A11-F16',
  title: 'Flicker-free runtime theme switching',
  expected:
    'setTheme and setDensity apply in one synchronous pass without re-render. Scroll, focus and selection are unchanged. war-theme-change fires once per change.',
  controls: [
    choice('mode', 'mode', 'light', ['light', 'dark', 'high-contrast']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log, button) {
    element.keyField = 'id';
    element.theme = { mode: 'light' };
    element.data = Array.from({ length: 30 }, (_, id) => ({
      id,
      name: `Row ${id}`,
    }));
    element.addEventListener('war-theme-change', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
    button('Apply theme', () => element.setTheme(values.mode as 'dark'));
    button('Pre-paint recipe', () => log(prePaintScript()));
  },
});
