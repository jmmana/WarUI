import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A02-F10', {
  title: 'Programmatic selection',
  text: 'Methods select, clear and focus options; unknown values are ignored.',
  setup({ element, button, watch }) {
    watch('war-change');
    button('select(team)', () => element.select('team'));
    button('clear()', () => element.clear());
    button('focusOption(business)', () => element.focusOption('business'));
    button('select(unknown)', () => element.select('unknown'));
  },
});
