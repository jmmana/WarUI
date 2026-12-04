import {
  alertExample,
  check,
  choice,
  severities,
} from '../../lib/alert-example.js';

export default alertExample({
  featureId: 'ALER-A01-F08',
  title: 'Monochrome and inverse alert colors',
  description:
    'Remove hue, swap the background and foreground, or combine both settings.',
  expectedBehavior:
    'Toggle the treatments independently. The icon continues to communicate the severity and the text stays readable.',
  controls: [
    check('monochrome', 'Monochrome'),
    check('inverse', 'Inverse'),
    choice('severity', 'Severity', 'success', severities),
  ],
  message: 'Your changes have been saved.',
  attributes: [
    ['severity', 'success'],
    ['appearance', 'filled'],
    ['inverse', true],
  ],
  configure(alert, _, values) {
    alert.toggleAttribute('monochrome', Boolean(values.monochrome));
    alert.toggleAttribute('inverse', Boolean(values.inverse));
    alert.setAttribute('severity', String(values.severity));
  },
});
