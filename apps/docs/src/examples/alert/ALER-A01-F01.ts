import { alertExample, choice, severities } from '../../lib/alert-example.js';

export default alertExample({
  featureId: 'ALER-A01-F01',
  title: 'Built-in alert severities',
  description:
    'Give status updates, warnings and errors distinct colors and icons.',
  expectedBehavior:
    'Compare the five severities, then change the live alert to see its icon, border and colors update.',
  controls: [choice('severity', 'Try a severity', 'info', severities)],
  message: 'The current severity applies to this alert.',
  attributes: [['severity', 'info']],
  configure(alert, target, values) {
    const examples = target.ownerDocument.createElement('div');
    examples.style.cssText =
      'display:grid;grid-template-columns:repeat(auto-fit,minmax(8rem,1fr));gap:.5rem;margin-block-end:1rem';
    for (const severity of severities) {
      const example = alert.cloneNode() as typeof alert;
      example.setAttribute('severity', severity);
      example.textContent = severity[0]!.toUpperCase() + severity.slice(1);
      examples.append(example);
    }
    target.prepend(examples);
    alert.setAttribute('severity', String(values.severity));
  },
});
