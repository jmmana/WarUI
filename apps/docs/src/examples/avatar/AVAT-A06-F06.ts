import { check } from '../../lib/avatar-example.js';
import { avatarThemeExample } from '../../lib/avatar-theme-example.js';

export default avatarThemeExample(
  {
    featureId: 'AVAT-A06-F06',
    title: 'Reflected interaction states',
    description: 'Interaction states are reflected as stable data-state values and CustomStateSet entries when supported.',
    expectedBehavior: 'Toggle selected or disabled to inspect the reflected state list on the custom element.',
    controls: [check('selected', 'Selected'), check('disabled', 'Disabled')],
    render(target, values) {
      const avatar = target.ownerDocument.createElement('war-avatar');
      avatar.setAttribute('name', 'Ada Lovelace');
      for (const state of ['selected', 'disabled'])
        if (values[state] === true) avatar.setAttribute(state, '');
      target.append(avatar);
    },
  },
  [['selected', true]],
);
