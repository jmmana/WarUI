import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A10-F12', {
  title: 'Testing utilities per framework',
  text: 'A DOM tester drives the group in any framework without internal selectors.',
  async setup({ element, button }) {
    const { radioGroupTester } = await import('@warlockcode/warui');
    const user = radioGroupTester(element);
    button('setData', () => user.setData([{ value: 'x', label: 'From test' }]));
    button('click', () => user.click('x'));
    button('state', () => user.state());
  },
});
