import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A10-F07', {
  title: 'Server-side rendering and hydration',
  text: 'Server markup is native radios that the element upgrades.',
  async setup({ element, show }) {
    const { renderRadioGroupStatic } = await import('@warlockcode/warui');
    show(
      renderRadioGroupStatic({
        label: 'Plan',
        value: 'team',
        options: [{ value: 'free' }, { value: 'team' }],
      }),
    );
    element.options = undefined;
    element.insertAdjacentHTML(
      'beforeend',
      '<label><input type="radio" value="free">Free</label><label><input type="radio" value="team">Team</label>',
    );
    element.value = 'team';
  },
});
