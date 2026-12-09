import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A11-F20',
  'Cross-Tab Synchronisation',
  'sync-tabs applies progress saved by another tab.',
  {
    setup: ({ s, stage, log, button }) => {
      s.persistKey = `t-${stage.className}`;
      s.syncTabs = true;
      button('Another tab saves step 3', async () => {
        const snapshot = { ...s.getSnapshot(), active: 'pay' };
        window.dispatchEvent(
          new StorageEvent('storage', {
            key: s.persistKey,
            newValue: JSON.stringify(snapshot),
          }),
        );
        await s.updateComplete;
        log(s.getState().id);
      });
    },
    code: "s.persistKey = `t-${stage.className}`;\ns.syncTabs = true;\nbutton('Another tab saves step 3', async () => { const snapshot = { ...s.getSnapshot(), active: 'pay' }; window.dispatchEvent(new StorageEvent('storage', { key: s.persistKey, newValue: JSON.stringify(snapshot) })); await s.updateComplete; log(s.getState().id); });",
  },
);
