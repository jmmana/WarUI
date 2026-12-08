import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A04-F11',
  'Loading and disabled states for parts',
  'Single parts can be disabled or loading on their own.',
  {
    attributes: [['label', 'Location']],
    setup: ({ g, button }) => {
      g.inputs = [
        { name: 'country', placeholder: 'Country' },
        { name: 'city', placeholder: 'City' },
      ];
      button(
        'Toggle city disabled',
        () => (g.disabledParts = g.disabledParts?.length ? [] : ['city']),
      );
      button('Load city', () => {
        g.inputs = [
          g.inputs![0]!,
          {
            name: 'city',
            placeholder: 'Loading…',
            loading: true,
            disabled: true,
          },
        ];
        setTimeout(
          () =>
            (g.inputs = [g.inputs![0]!, { name: 'city', placeholder: 'City' }]),
          1200,
        );
      });
    },
    code: "g.inputs = [{ name: 'country', placeholder: 'Country' }, { name: 'city', placeholder: 'City' }];\nbutton('Toggle city disabled', () => (g.disabledParts = g.disabledParts?.length ? [] : ['city']));\nbutton('Load city', () => { g.inputs = [g.inputs![0]!, { name: 'city', placeholder: 'Loading\u2026', loading: true, disabled: true }]; setTimeout(() => (g.inputs = [g.inputs![0]!, { name: 'city', placeholder: 'City' }]), 1200); });",
  },
);
