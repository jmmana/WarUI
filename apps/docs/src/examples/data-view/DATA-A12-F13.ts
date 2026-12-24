import { dataviewExample } from '../../lib/data-view-example.js';
import { createSelect, createToggle, getEmployees, setTable } from '../../lib/data-view-state-demo.js';

export default dataviewExample({
  id: 'DATA-A12-F13',
  title: 'Anchor-Based Scroll and Selection Restoration',
  expected:
    'Capture, insert rows at the top and restore: the anchor strategy brings the same row back to the top, the pixel strategy shows other rows. With "Restore focus" the focused row has the focus again.',
  controls: [],
  attributes: () => [['layout', 'table']],
  setup(element, _values, log, button) {
    setTable(element, getEmployees(50_000));
    element.virtual = true;
    element.style.blockSize = '24rem';
    element.style.overflow = 'auto';
    const strategy = createSelect(element, 'Strategy', ['anchor', 'pixel']);
    const focus = createToggle(element, 'Restore focus', true);
    let saved: ReturnType<typeof element.getState> | undefined;
    let inserted = 0;
    button('Capture', () => {
      saved = element.getState({ include: ['scroll'] });
      log(`Row ${saved.scroll?.anchorKey} is at the top`);
    });
    button('Insert 100 rows at top', () => {
      const added = Array.from({ length: 100 }, () => ({
        id: -++inserted,
        name: `New ${inserted}`,
        team: 'New',
        salary: 0,
      }));
      element.data = [...added, ...(element.data as typeof added)];
    });
    button('Restore', () => {
      if (saved)
        element.setState(saved, {
          include: ['scroll'],
          restoreOptions: {
            scrollStrategy: strategy.value as 'anchor' | 'pixel',
            restoreFocus: focus.checked,
          },
        });
    });
  },
});
