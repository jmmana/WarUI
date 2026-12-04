import { check } from '../../lib/avatar-example.js';
import { avatarThemeExample } from '../../lib/avatar-theme-example.js';

export default avatarThemeExample(
  {
    featureId: 'AVAT-A06-F06',
    title: 'Reflected interaction states',
    description: 'Interaction states are reflected as stable data-state values and CustomStateSet entries when supported.',
    expectedBehavior: 'Toggle selected or disabled to inspect the reflected state list on the custom element.',
    controls: [check('selected', 'Selected'), check('disabled', 'Disabled')],
    api: [{ kind: 'state', name: 'data-state', type: 'space-separated state names', description: 'Reflects hovered, focused, selected, disabled, loading, error and empty states.' }, { kind: 'CSS state', name: ':state(selected)', type: 'CustomStateSet', description: 'Available when the browser supports ElementInternals custom states.' }],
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
