import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A04-F04', {
  title: 'Badges and status chips',
  text: 'Badges add status next to the label and update live.',
  props: { options: [{ value: 'a', label: 'Beta channel', badge: 'New' }] },
  setup({ element, button }) {
    button('Update badge', () => {
      element.options = [
        { value: 'a', label: 'Beta channel', badge: 'Stable' },
      ];
    });
  },
});
