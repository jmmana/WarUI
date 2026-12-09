import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A02-F11',
  'Link and navigation items',
  'Entries with href are real links; war-navigate lets a router take over.',
  {
    setup: ({ d, log }) => {
      d.items = [
        { id: 'docs', label: 'Documentation', href: '#docs' },
        {
          id: 'repo',
          label: 'Repository',
          href: 'https://github.com/jmmana/warui',
          target: '_blank',
        },
      ];
      d.addEventListener('war-navigate', (event) => {
        log('the application routes this link');
        event.preventDefault();
      });
    },
    code: "d.items = [{ id: 'docs', label: 'Documentation', href: '#docs' }, { id: 'repo', label: 'Repository', href: 'https://github.com/jmmana/warui', target: '_blank' }];\nd.addEventListener('war-navigate', (event) => { log('the application routes this link'); event.preventDefault(); });",
  },
);
