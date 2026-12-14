import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

export default datalistExample({
  id: 'DATA-A01-F20',
  title: 'State-preserving refresh and source swapping',
  expected:
    'Refreshing keeps the anchored row in place, the focused row focused and the selection intact. Swapping to the archive source keeps selection for keys present in both and reports dropped keys.',
  controls: [
    check('scroll', 'Preserve scroll', true),
    check('focus', 'Preserve focus', true),
    check('selection', 'Preserve selection', true),
    choice('anchor', 'Scroll anchor', 'key', ['key', 'offset']),
  ],
  setup(list, values, log, button) {
    list.itemKey = 'id';
    list.textField = 'title';
    list.scrollAnchor = values.anchor === 'offset' ? 'offset' : 'key';
    list.preserveState = {
      scroll: !!values.scroll,
      focus: !!values.focus,
      selection: !!values.selection,
    };
    let newest = 100;
    const live = () =>
      Array.from({ length: 100 }, (_, offset) => ({
        id: newest - offset,
        title: `Ticket ${newest - offset}`,
      }));
    list.dataProvider = () => ({ items: live() });
    list.selectedKeys = [95];
    list.addEventListener('stateRestore', (event) => {
      const detail = (
        event as CustomEvent<{ restoredKeys: number[]; droppedKeys: number[] }>
      ).detail;
      log(
        `restored ${detail.restoredKeys.length}, dropped ${detail.droppedKeys.length}`,
      );
    });
    button('New tickets arrive', () => {
      newest += 3;
      list.refresh();
    });
    button('Swap to archive source', () => {
      list.dataProvider = () => ({
        items: Array.from({ length: 50 }, (_, offset) => ({
          id: 120 - offset * 2,
          title: `Archived ticket ${120 - offset * 2}`,
        })),
      });
    });
  },
});
