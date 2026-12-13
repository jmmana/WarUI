import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A11-F02',
  title: 'Built-in light and dark themes',
  expected:
    'Light and dark switch every part instantly. Auto follows the simulated OS preference. data-war-theme and color-scheme reflect the resolved theme.',
  controls: [
    choice('theme', 'mode', 'auto', ['light', 'dark', 'auto']),
    choice('os', 'os', 'light', ['light', 'dark']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log) {
    element.keyField = 'id';
    element.theme = {
      mode: values.theme as 'auto',
      osScheme: values.os as 'light',
    };
    element.data = [
      { id: 1, name: 'Ada' },
      { id: 2, name: 'Grace' },
    ];
    log(`resolved: ${element.getResolvedTheme()}`);
  },
});
