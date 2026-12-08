import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A06-F12', {
  title: 'Testing and debugging helpers',
  text: 'A tester drives the group and state can be read.',
  props: { debug: true },
  async setup({ element, button }) {
    const { radioGroupTester } = await import('@warlockcode/warui');
    const user = radioGroupTester(element);
    button('Simulate click', () => user.click('team'));
    button('Simulate End', () => user.press('End'));
    button('State', () => user.state());
  },
});
