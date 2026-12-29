import { liveKeyboard } from '../../lib/dashboard-keyboard-example.js';

export default liveKeyboard(
  'DASH-A10-F12',
  'Focus after adding a panel',
  'Focus follows the new panel, the trigger or nothing, and the place is announced.',
  {
    code: "{ focusOnAdd: 'new-panel' }",
    setup({ keys, select, button, watch }) {
      select(
        'Focus on add',
        ['new-panel', 'trigger', 'none'],
        'new-panel',
        (value) => keys.setOptions({ focusOnAdd: value as never }),
      );
      let at = 'auto';
      select('Position', ['auto', 'end'], 'auto', (value) => (at = value));
      let count = 0;
      button('Add widget', () => {
        const y = at === 'end' ? 20 : 0;
        keys.createPanel({
          id: `map${++count}`,
          title: 'Map',
          x: 0,
          y,
          w: 4,
          h: 2,
        });
      });
      watch('panel-add');
    },
  },
);
