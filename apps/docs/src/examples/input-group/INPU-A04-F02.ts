import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A04-F02',
  'Per-part validation',
  'Errors name the failing part.',
  {
    attributes: [['label', 'Name']],
    setup: ({ g, log, button }) => {
      g.inputs = [
        { name: 'first', placeholder: 'First' },
        { name: 'last', placeholder: 'Last' },
      ];
      g.validators = {
        first: (v) => (v ? '' : 'First name is missing'),
        last: (v) => (v.length > 1 ? '' : 'Last name is too short'),
      };
      button('Validate', () => log(`valid: ${g.validate()}`));
    },
    code: "g.inputs = [{ name: 'first', placeholder: 'First' }, { name: 'last', placeholder: 'Last' }];\ng.validators = { first: (v) => (v ? '' : 'First name is missing'), last: (v) => (v.length > 1 ? '' : 'Last name is too short') };\nbutton('Validate', () => log(`valid: ${g.validate()}`));",
  },
);
