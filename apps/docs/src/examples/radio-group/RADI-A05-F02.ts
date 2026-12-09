import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A05-F02', {
  title: 'Custom validation rules',
  text: 'Synchronous and asynchronous rules combine their messages.',
  props: {
    showError: 'always',
    validators: [(value) => (value === 'free' ? 'Free has no support.' : '')],
    asyncValidator: (value) =>
      Promise.resolve(value === 'business' ? 'Needs approval.' : ''),
  },
});
