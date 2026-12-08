import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A02-F09', {
  title: 'Confirm before changing',
  text: 'Changing an existing choice asks first.',
  props: { confirmChange: true, value: 'free' },
});
