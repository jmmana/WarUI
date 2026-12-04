import {
  alertExample,
  check,
  choice,
  severities,
} from '../../lib/alert-example.js';

export default alertExample({
  featureId: 'ALER-A01-F12',
  title: 'Inherit severity from a parent section',
  description: 'Set one severity for a section and let an alert opt in to it.',
  expectedBehavior:
    'Changing the parent severity updates the alert. Enable the local override to see success take precedence.',
  controls: [
    choice('parent', 'Section severity', 'error', severities),
    check('local', 'Override with success'),
  ],
  message: 'Review the highlighted form fields.',
  attributes: [['inherit-severity', true]],
  configure(alert, target, values) {
    const section = target.ownerDocument.createElement('section');
    section.setAttribute('alert-severity', String(values.parent));
    target.append(section);
    section.append(alert);
    if (values.local) alert.setAttribute('severity', 'success');
  },
  sample: (snippet) =>
    `<section alert-severity="error">\n  ${snippet}\n</section>`,
});
