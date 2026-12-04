import {
  alertExample,
  check,
  choice,
  severities,
} from '../../lib/alert-example.js';

export default alertExample({
  featureId: 'ALER-A01-F11',
  title: 'Severity-tinted gradient',
  description: 'Blend the current surface with its severity color.',
  expectedBehavior:
    'Enable or disable the gradient and switch severity. The gradient stays subtle in inverse mode and becomes flat in forced colors.',
  controls: [
    check('gradient', 'Gradient', true),
    check('inverse', 'Inverse'),
    choice('severity', 'Severity', 'success', severities),
  ],
  message: 'Your workspace is ready to use.',
  attributes: [
    ['severity', 'success'],
    ['surface', 'gradient'],
    ['appearance', 'soft'],
  ],
  configure(alert, _, values) {
    alert.setAttribute('surface', values.gradient ? 'gradient' : 'flat');
    alert.setAttribute('severity', String(values.severity));
    alert.toggleAttribute('inverse', Boolean(values.inverse));
  },
});
