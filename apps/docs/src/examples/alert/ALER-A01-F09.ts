import { alertExample, choice, severities } from '../../lib/alert-example.js';

export default alertExample({
  featureId: 'ALER-A01-F09',
  title: 'Announcement politeness',
  description:
    'Use the default announcement timing for each severity, or override it.',
  expectedBehavior:
    'Check the role and aria-live readout. Warnings and errors are assertive. An override takes precedence, including Off.',
  controls: [
    choice('severity', 'Severity', 'warning', severities),
    choice('politeness', 'Announcement timing', 'default', [
      'default',
      'polite',
      'assertive',
      'off',
    ]),
  ],
  message: 'A live announcement for the current severity.',
  attributes: [['severity', 'warning']],
  async configure(alert, target, values) {
    alert.setAttribute('severity', String(values.severity));
    if (values.politeness !== 'default')
      alert.setAttribute('politeness', String(values.politeness));
    await alert.updateComplete;
    const message = alert.shadowRoot?.querySelector('[part="message"]');
    const output = target.ownerDocument.createElement('output');
    output.textContent = `Role ${message?.getAttribute('role') ?? 'none'} · aria-live ${message?.getAttribute('aria-live')}`;
    target.append(output);
  },
});
