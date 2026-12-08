import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A06-F09',
  'Loading spinner appearance & placement tokens',
  'The spinner can sit before the label or replace it, with its own size.',
  {
    setup: ({ d, button }) => {
      d.busy = true;
      d.style.setProperty('--war-split-spinner-size', '1.25rem');
      for (const placement of ['prefix', 'replace'] as const)
        button(placement, () => {
          d.loadingPlacement = placement;
        });
    },
    code: "d.busy = true;\nd.style.setProperty('--war-split-spinner-size', '1.25rem');\nfor (const placement of ['prefix', 'replace'] as const)\n  button(placement, () => { d.loadingPlacement = placement; });",
  },
);
