import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A10-F15',
  'Class slots (classNames map)',
  'classNames adds your classes to named parts; a function receives the part state.',
  [],
  {
    setup: (box) => {
      const style = box.ownerDocument.createElement('style');
      style.textContent =
        '.pill{border-radius:999px}.picked{font-weight:bold}.row{opacity:.9}';
      queueMicrotask(() => box.before(style));
      Object.assign(box, {
        classNames: {
          input: 'pill',
          option: (state: { selected: boolean }) =>
            state.selected ? 'picked' : 'row',
        },
      });
    },
  },
);
