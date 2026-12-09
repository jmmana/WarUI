import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A02-F05',
  'Confirm risky items',
  'An entry with confirmMessage asks before it runs.',
  {
    setup: ({ d, doc }) => {
      d.items = [
        {
          id: 'delete',
          label: 'Delete account',
          tone: 'danger',
          confirmMessage: 'Delete the account?',
        },
      ];
      d.confirmAction = (message) => doc.defaultView!.confirm(message);
    },
    code: "d.items = [{ id: 'delete', label: 'Delete account', tone: 'danger', confirmMessage: 'Delete the account?' }];\nd.confirmAction = (message) => doc.defaultView!.confirm(message);",
  },
);
