import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A09-F14',
  title: 'Visible, unobscured focus indicator',
  expected:
    'Keyboard focus shows a themeable ring (--war-focus-ring-color, -width, -offset) only under :focus-visible. Focused items scroll clear of the sticky offset.',
  controls: [
    choice('width', 'ring width', '2px', ['2px', '3px', '4px']),
    choice('sticky', 'stickyOffsetTop', '64', ['0', '64']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.style.setProperty('--war-focus-ring-width', String(values.width));
    element.a11y = {
      label: 'Cards',
      stickyOffsetTop: Number(values.sticky),
      announcer: 'off',
    };
    element.addEventListener('focusin', () =>
      log(`ring ${String(values.width)}, offset ${String(values.sticky)}px`),
    );
    element.data = Array.from({ length: 40 }, (_, id) => ({
      id,
      name: `Card ${id + 1}`,
    }));
  },
});
