import {
  alertExample,
  appearances,
  choice,
  severities,
} from '../../lib/alert-example.js';

export default alertExample({
  featureId: 'ALER-A01-F04',
  title: 'Filled, outlined and soft appearances',
  description: 'Change the surface treatment without changing the severity.',
  expectedBehavior:
    'Choose a severity and compare the three appearances. The appearance control changes the first alert while the others keep their own setting.',
  controls: [
    choice('appearance', 'Preview appearance', 'filled', appearances),
    choice('severity', 'Severity', 'warning', severities),
  ],
  message: 'Review the highlighted fields.',
  attributes: [
    ['appearance', 'filled'],
    ['severity', 'warning'],
  ],
  configure(alert, target, values) {
    alert.setAttribute('appearance', String(values.appearance));
    alert.setAttribute('severity', String(values.severity));
    for (const appearance of appearances) {
      if (appearance === values.appearance) continue;
      const example = alert.cloneNode() as typeof alert;
      example.setAttribute('appearance', appearance);
      example.style.marginBlockStart = '.5rem';
      target.append(example);
    }
  },
});
