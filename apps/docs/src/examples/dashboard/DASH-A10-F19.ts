import { liveKeyboard } from '../../lib/dashboard-keyboard-example.js';

export default liveKeyboard(
  'DASH-A10-F19',
  'Panel action menu',
  'Shift+F10 or the ContextMenu key opens every layout action as a menu.',
  {
    code: '{ panelMenuItems: [] }',
    setup({ keys, log, toggle, button, watch }) {
      toggle('Custom items', false, (value) =>
        keys.setOptions({
          panelMenuItems: value
            ? [
                {
                  id: 'copy',
                  label: 'Copy title',
                  run: (panel) => log(panel.title),
                },
              ]
            : [],
        }),
      );
      button('Open the menu of Revenue', () => keys.openMenu('revenue'));
      watch('panel-menu-open', 'panel-menu-close');
    },
  },
);
