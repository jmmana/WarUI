import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A09-F11',
  'Dev-mode configuration diagnostics (conflicting or invalid props)',
  'diagnostics() lists conflicting configuration.',
  {
    setup: ({ d, log, button }) => {
      button('Conflict', () => {
        d.mode = 'button-only';
        log(d.diagnostics().warnings);
      });
      button('Another', () => {
        d.mode = 'dropdown-only';
        d.primaryAction = () => {};
        log(d.diagnostics().warnings);
      });
    },
    code: "button('Conflict', () => { d.mode = 'button-only'; log(d.diagnostics().warnings); });\nbutton('Another', () => { d.mode = 'dropdown-only'; d.primaryAction = () => {}; log(d.diagnostics().warnings); });",
  },
);
