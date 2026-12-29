import { liveKeyboard } from '../../lib/dashboard-keyboard-example.js';

export default liveKeyboard(
  'DASH-A10-F13',
  'Focus after removing a panel',
  'Delete hands the focus to a predictable neighbour, never to the page.',
  {
    code: "{ focusOnRemove: 'next' }",
    isEditing: true,
    setup({ keys, toggle, select, watch }) {
      select(
        'Focus on remove',
        ['next', 'previous', 'nearest-spatial', 'container'],
        'next',
        (value) => keys.setOptions({ focusOnRemove: value as never }),
      );
      toggle('Confirm remove', false, (value) =>
        keys.setOptions({ confirmRemove: value }),
      );
      watch('panel-remove');
    },
  },
);
