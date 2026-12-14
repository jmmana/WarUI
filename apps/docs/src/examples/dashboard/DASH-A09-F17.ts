import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A09-F17',
  'Edit session with commit and revert',
  'beginEdit starts a session. commitEdit keeps the changes and revertEdit restores the layout from before.',
  {
    code: "el.beginEdit();\nel.moveItem('orders', 4, 4);\nel.revertEdit();",
    async setup({ s, log, button, watch }) {
      watch('edit-commit', 'edit-revert');
      const state = () =>
        log(`dirty ${s.isDirty}, orders y ${s.getPanel('orders')?.y}`);
      button('Begin edit', () => {
        s.beginEdit();
        state();
      });
      button('Move orders', () => {
        s.moveItem('orders', 4, 4);
        void s.updateComplete.then(state);
      });
      button('Commit', () => {
        s.commitEdit();
        state();
      });
      button('Revert', () => {
        s.revertEdit();
        void s.updateComplete.then(state);
      });
    },
  },
);
