import { buttonMarkup } from '../../lib/button-markup-example.js';

export default buttonMarkup({
  featureId: 'BUTT-A07-F13',
  title: 'Close button',
  description:
    'An icon-only war-button with a name and a 24px minimum hit area.',
  expectedBehavior: 'Activation dismisses the message.',
  markup: `<p data-alert>Upload finished <war-button icon-only variant="ghost" size="sm" hit-area="aa" start-icon="close" aria-label="Dismiss"></war-button></p>`,
  setup(stage, log) {
    stage.querySelector('war-button')?.addEventListener('war-click', () => {
      stage.querySelector('[data-alert]')?.remove();
      log('dismissed');
    });
  },
});
