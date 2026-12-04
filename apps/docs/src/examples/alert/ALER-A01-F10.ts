import {
  alertExample,
  check,
  choice,
  severities,
} from '../../lib/alert-example.js';

export default alertExample({
  featureId: 'ALER-A01-F10',
  title: 'Persistent status indicator',
  description:
    'Place a severity dot beside the alert or inside an independent status area.',
  expectedBehavior:
    'Collapse the message to keep the status dot visible. Change severity to update the dot. Closing the alert removes it.',
  controls: [
    check('indicator', 'Show indicator', true),
    check('collapsed', 'Collapse message'),
    choice('severity', 'Severity', 'error', severities),
  ],
  message: 'Some entries could not be saved.',
  attributes: [
    ['severity', 'error'],
    ['status-indicator', true],
    ['indicator-target', '#form-status'],
    ['indicator-label', 'A validation issue is present'],
    ['dismissible', true],
  ],
  configure(alert, target, values) {
    const status = target.ownerDocument.createElement('div');
    status.textContent = 'Form status ';
    status.style.marginBlockEnd = '.75rem';
    target.prepend(status);
    alert.indicatorTarget = status;
    alert.toggleAttribute('status-indicator', Boolean(values.indicator));
    alert.toggleAttribute('collapsed', Boolean(values.collapsed));
    alert.setAttribute('severity', String(values.severity));
    alert.indicatorLabel = `Current form status: ${values.severity}`;
    const visibility = target.ownerDocument.createElement('button');
    visibility.type = 'button';
    visibility.textContent = 'Dismiss or restore alert';
    visibility.addEventListener('click', () => {
      if (alert.open) alert.dismiss();
      else alert.open = true;
    });
    target.append(visibility);
  },
  sample: (snippet) => `<div id="form-status">Form status </div>\n${snippet}`,
});
