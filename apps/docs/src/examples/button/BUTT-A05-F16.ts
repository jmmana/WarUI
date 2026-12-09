import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A05-F16',
  title: 'Two step confirm',
  description: 'confirm-mode two-step arms first and activates second.',
  expectedBehavior:
    'The label changes to Confirm and disarms after the timeout.',
  label: 'Delete',
  attributes: [
    ['confirm-mode', 'two-step'],
    ['confirm-text', 'Confirm delete'],
  ],
  setup(element, log) {
    let count = 0;
    Object.assign(element, {
      onActivate: () => log(`activated ${++count}`),
      onActivateIgnored: ({ reason }: { reason: string }) =>
        log(`ignored: ${reason}`),
      onConfirmDisarm: (reason: string) => log(`disarmed: ${reason}`),
    });
  },
});
