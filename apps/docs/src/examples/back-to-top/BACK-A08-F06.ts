import {
  backToTopFrameworkExample,
  frameworkControl,
} from '../../lib/back-to-top-framework-example.js';

export default backToTopFrameworkExample({
  featureId: 'BACK-A08-F06',
  title: 'Forms and state integration',
  description:
    'Keep a parent form or state store synchronized with visibility and scroll events, including reset and external updates.',
  apiName: 'register / Controller / FormControl / reset',
  controls: [
    frameworkControl('state', 'Parent state', 'visible', ['visible', 'hidden']),
  ],
  attributes(values) {
    return [['visible', String(values['state']) === 'visible']];
  },
  run(values) {
    return `state: ${String(values['state'])}`;
  },
});
