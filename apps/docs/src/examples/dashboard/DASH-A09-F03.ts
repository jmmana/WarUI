import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A09-F03',
  'Cancelable beforeModeChange guard',
  'A listener can cancel war-before-mode-change, for example to ask for confirmation before leaving edit mode.',
  {
    attributes: { editable: '' },
    code: "el.addEventListener('war-before-mode-change', (e) => e.preventDefault());\nel.setMode('edit'); // false",
    async setup({ s, log, button, toggle, watch }) {
      let block = true;
      toggle('Block changes', true, (on) => {
        block = on;
      });
      s.addEventListener('war-before-mode-change', (e) => {
        if (block) e.preventDefault();
      });
      watch('before-mode-change', 'edit-mode-change');
      button('Switch mode', () => {
        const ok = s.setMode(s.mode === 'edit' ? 'view' : 'edit');
        log('changed: ' + ok + ', mode ' + s.mode);
      });
    },
  },
);
