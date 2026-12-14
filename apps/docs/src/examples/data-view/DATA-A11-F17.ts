import { dataviewExample } from '../../lib/data-view-example.js';
import {
  registerDataViewTheme,
  resolveThemeDefinition,
  themeToCss,
} from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A11-F17',
  title: 'Custom theme authoring and extension',
  expected:
    'defineTheme and registerDataViewTheme build a theme from semantic seeds. Exported CSS is scoped to [data-war-theme]. Pairs below AA contrast are flagged and circular extends throws.',
  controls: [],
  attributes: () => [['layout', 'list']],
  setup(element, _values, log) {
    element.keyField = 'id';
    registerDataViewTheme({
      name: 'brand',
      semantic: {
        surface: '#fff8f0',
        text: '#2b1d0e',
        primary: '#b45309',
        neutral: '#d6c3ad',
      },
    });
    element.theme = { mode: 'brand' };
    element.data = Array.from({ length: 5 }, (_, id) => ({
      id,
      name: `Row ${id}`,
    }));
    log(themeToCss('brand'));
    log(JSON.stringify(resolveThemeDefinition('brand')?.warnings));
  },
});
