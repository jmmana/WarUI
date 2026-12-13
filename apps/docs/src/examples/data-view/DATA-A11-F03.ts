import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';
import { dataViewContrastRatio } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A11-F03',
  title: 'High-contrast theme and forced-colors support',
  expected:
    'High contrast thickens borders and adds outline, check mark and dashed cues. Forced-colors emulation keeps every state distinguishable without colour.',
  controls: [
    choice('theme', 'mode', 'high-contrast', [
      'light',
      'dark',
      'high-contrast',
    ]),
    choice('forced', 'forced', 'off', ['off', 'on']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log) {
    element.keyField = 'id';
    element.theme = {
      mode: values.theme as 'light',
      forcedColors: values.forced === 'on',
    };
    element.selection = 'multiple';
    element.data = [
      { id: 1, name: 'Selected row' },
      { id: 2, name: 'Plain row' },
    ];
    log(`text contrast ${dataViewContrastRatio('#ffffff', '#000000').toFixed(1)}:1`);
  },
});
