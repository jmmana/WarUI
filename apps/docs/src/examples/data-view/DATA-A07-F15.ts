import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A07-F15',
  title: 'Lasso modifiers and autoscroll over a virtualized list',
  expected:
    'Hold Ctrl or Cmd to add to the selection, Ctrl+Shift to toggle. Resting near the top or bottom edge scrolls; rows that leave the screen stay selected and one change event is sent on release.',
  controls: [
    choice('lassoModifierBehavior', 'Ctrl/Cmd', 'add', ['add', 'toggle']),
    choice('autoScrollEdge', 'Edge zone', '40', ['20', '40', '80']),
    choice('autoScrollSpeed', 'Speed', 'normal', ['slow', 'normal', 'fast']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.selectionMode = 'multiple';
    element.virtual = true;
    element.style.cssText = 'display:block;height:320px;overflow:auto';
    element.lassoSelection = true;
    element.lassoModifierBehavior = values.lassoModifierBehavior as
      'add' | 'toggle';
    element.autoScrollEdge = Number(values.autoScrollEdge);
    element.autoScrollSpeed = values.autoScrollSpeed as
      'slow' | 'normal' | 'fast';
    element.selectionOptions = {
      defaultSelectedKeys: Array.from({ length: 15 }, (_, id) => id * 3),
    };
    element.onSelectionChange = ({ keys }) => log(`${keys.length} selected`);
    element.data = Array.from({ length: 2000 }, (_, id) => ({
      id,
      name: `Item ${id + 1}`,
    }));
  },
});
