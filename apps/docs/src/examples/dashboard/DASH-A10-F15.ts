import { liveKeyboard } from '../../lib/dashboard-keyboard-example.js';

export default liveKeyboard(
  'DASH-A10-F15',
  'Focus return after panel settings',
  'Save, cancel, Escape and the backdrop all return focus to the gear button.',
  {
    code: '{ settings: (panel, modal) => form }',
    setup({ keys, s, doc, toggle, watch }) {
      let isRebuilding = false;
      toggle(
        'Save rebuilds the panel',
        false,
        (value) => (isRebuilding = value),
      );
      keys.setOptions({
        settings(panel, modal) {
          const box = doc.createElement('div');
          for (const reason of ['save', 'cancel'] as const) {
            const node = doc.createElement('button');
            node.type = 'button';
            node.textContent = reason;
            node.onclick = () => {
              if (reason === 'save' && isRebuilding) {
                const items = s.getLayout();
                s.items = items.filter((p) => p.id !== panel.id);
                void s.updateComplete.then(() => (s.items = items));
              }
              modal.close(reason);
            };
            box.append(node);
          }
          return box;
        },
      });
      s.items = s.items.map((item) => ({
        ...item,
        actions: [{ id: 'settings', label: 'Settings' }],
      }));
      watch('panel-settings-close');
    },
  },
);
