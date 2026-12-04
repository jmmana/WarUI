import {
  alertExample,
  check,
  choice,
  severities,
} from '../../lib/alert-example.js';

export default alertExample({
  featureId: 'ALER-A01-F06',
  title: 'Severity accent on any edge',
  description: 'Draw an extra colored line along an edge of the alert.',
  expectedBehavior:
    'Enable the accent, change its position and switch severity. Start and end follow the writing direction.',
  controls: [
    check('accent', 'Show accent', true),
    choice('position', 'Edge', 'start', ['start', 'end', 'top', 'bottom']),
    choice('severity', 'Severity', 'warning', severities),
    check('rtl', 'Right to left'),
  ],
  message: 'An outlined alert with an optional accent.',
  attributes: [
    ['severity', 'warning'],
    ['appearance', 'outlined'],
    ['accent', true],
    ['accent-position', 'start'],
  ],
  configure(alert, _, values) {
    alert.toggleAttribute('accent', Boolean(values.accent));
    alert.setAttribute('accent-position', String(values.position));
    alert.setAttribute('severity', String(values.severity));
    alert.dir = values.rtl ? 'rtl' : 'ltr';
  },
});
