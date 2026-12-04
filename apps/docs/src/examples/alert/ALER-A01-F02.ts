import { alertExample, check } from '../../lib/alert-example.js';
import type { WarAlert } from '@warlockcode/warui';

export default alertExample({
  featureId: 'ALER-A01-F02',
  title: 'Register a custom severity',
  description:
    'Map a severity name to a WarUI color family, icon and announcement level.',
  expectedBehavior:
    'Apply Critical before registering it to see the info fallback. Register it and the same alert switches to a warning color, double-exclamation icon and assertive announcement.',
  controls: [check('apply', 'Apply Critical', true)],
  message: 'A market threshold has been reached.',
  attributes: [['severity', 'critical']],
  configure(alert, target, values) {
    alert.setAttribute('severity', values.apply ? 'critical' : 'info');
    const register = target.ownerDocument.createElement('button');
    register.type = 'button';
    const Alert = alert.constructor as typeof WarAlert;
    register.textContent = Alert.severityMap.has('critical')
      ? 'Critical registered'
      : 'Register Critical';
    register.disabled = Alert.severityMap.has('critical');
    register.addEventListener('click', () => {
      Alert.registerSeverity('critical', {
        tone: 'warning',
        icon: '‼',
        politeness: 'assertive',
        label: 'Critical',
      });
      register.textContent = 'Critical registered';
      register.disabled = true;
    });
    target.append(register);
  },
  sample: (snippet) => `WarAlert.registerSeverity('critical', {
  tone: 'warning', icon: '‼', politeness: 'assertive', label: 'Critical'
});

${snippet}`,
});
