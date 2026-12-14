import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A11-F06',
  title: 'Focus indicator appearance',
  expected:
    'Arrow keys move a fully visible ring. In visible mode pointer clicks show no ring. Width, colour and offset come from --war-dv-focus-ring-* tokens.',
  controls: [
    choice('mode', 'focusRingMode', 'visible', ['visible', 'always']),
    choice('width', 'width', '2px', ['2px', '3px', '4px']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.keyField = 'id';
    element.theme = {
      focusRingMode: values.mode as 'visible',
      tokens: { 'focus-ring-width': String(values.width) },
    };
    element.data = Array.from({ length: 8 }, (_, id) => ({
      id,
      name: `Row ${id}`,
    }));
  },
});
