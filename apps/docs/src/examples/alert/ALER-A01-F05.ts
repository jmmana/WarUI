import { alertExample, choice } from '../../lib/alert-example.js';

export default alertExample({
  featureId: 'ALER-A01-F05',
  title: 'Alert density',
  description: 'Scale padding, typography and the icon together.',
  expectedBehavior:
    'Choose compact, comfortable or spacious. The alert changes size while the available actions and the close button stay easy to use.',
  controls: [
    choice('density', 'Density', 'comfortable', [
      'compact',
      'comfortable',
      'spacious',
    ]),
  ],
  message: 'Some records need attention before you can finish the import.',
  markup: '<button slot="actions" type="button">Review records</button>',
  attributes: [
    ['density', 'comfortable'],
    ['dismissible', true],
  ],
  configure(alert, target, values) {
    alert.setAttribute('density', String(values.density));
    const feedback = target.ownerDocument.createElement('output');
    alert.querySelector('button')?.addEventListener('click', () => {
      feedback.value = 'Review opened';
    });
    target.append(feedback);
  },
});
