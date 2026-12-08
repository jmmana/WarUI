import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A04-F04',
  'Command / action execution result & error feedback hook',
  'actionCompleteHook and actionErrorHook report every outcome.',
  {
    setup: ({ d, log, button }) => {
      d.actionCompleteHook = (id) => log(`completed ${id || 'primary'}`);
      d.actionErrorHook = (id, error) =>
        log(`failed ${id || 'primary'}: ${String(error)}`);
      button('Primary succeeds', () => {
        d.primaryAction = async () => {};
        void d.runPrimary();
      });
      button('Primary fails', () => {
        d.primaryAction = async () => {
          throw new Error('offline');
        };
        void d.runPrimary();
      });
    },
    code: "d.actionCompleteHook = (id) => log(`completed ${id || 'primary'}`);\nd.actionErrorHook = (id, error) => log(`failed ${id || 'primary'}: ${String(error)}`);\nbutton('Primary succeeds', () => { d.primaryAction = async () => {}; void d.runPrimary(); });\nbutton('Primary fails', () => { d.primaryAction = async () => { throw new Error('offline'); }; void d.runPrimary(); });",
  },
);
