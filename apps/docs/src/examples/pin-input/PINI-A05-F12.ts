import { pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A05-F12',
  title: 'Change summary',
  expectedBehavior: 'A concise summary of changes is available.',
  controls: [],
  attributes: () => [['label', 'Verification code']],
  setup: (el, { say, button }) => {
    button('Fill', () => el.setValue('123456'));
    button('Summarise', () => say(el.describeChanges()));
  },
});
