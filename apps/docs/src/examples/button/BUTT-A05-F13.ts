import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A05-F13',
  title: 'Hold to confirm',
  description:
    'hold-to-confirm-ms requires holding until the progress completes.',
  expectedBehavior: 'Releasing early cancels; holding confirms.',
  label: 'Hold to delete',
  attributes: [['hold-to-confirm-ms', '1200']],
  setup(element, log) {
    Object.assign(element, {
      onHoldConfirm: () => log('onHoldConfirm'),
      onHoldCancel: () => log('onHoldCancel'),
      onActivate: () => log('onActivate'),
    });
  },
});
