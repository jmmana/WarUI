import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A13-F04',
  title: 'Deterministic Test Mode',
  description:
    'WarUITestMode silences warnings and collapses transitions so snapshots are stable.',
  expectedBehavior:
    'Both buttons render identically with transitions collapsed.',
  markup: `<war-button>Stable</war-button><war-button loading>Stable loading</war-button>`,
  setup(stage, log) {
    log('WarUITestMode.instantTransitions collapses transitions to 0ms.');
  },
});
