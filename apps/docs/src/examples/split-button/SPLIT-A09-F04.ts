import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A09-F04',
  'Graceful error isolation when action or guard callbacks throw',
  'An action or guard that throws is reported and the button recovers.',
  {
    setup: ({ d, log, button }) => {
      d.onBeforeSelect = () => {
        throw new Error('guard failed');
      };
      d.actionErrorHook = (id, error) =>
        log(`${id || 'primary'}: ${String(error)}`);
      d.primaryAction = () => {
        throw new Error('action failed');
      };
      button('Run primary', () => d.runPrimary());
    },
    code: "d.onBeforeSelect = () => { throw new Error('guard failed'); };\nd.actionErrorHook = (id, error) => log(`${id || 'primary'}: ${String(error)}`);\nd.primaryAction = () => { throw new Error('action failed'); };\nbutton('Run primary', () => d.runPrimary());",
  },
);
