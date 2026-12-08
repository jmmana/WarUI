import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A06-F03',
  'File and folder list',
  'Folders sort first, files by name; double-click or Enter opens.',
  {
    attributes: [
      ['label', 'Project'],
      ['preset', 'files'],
    ],
    setup: ({ s, button }) => {
      s.items = [
        { value: 'r', text: 'readme.md', meta: '2 KB' },
        { value: 'src', text: 'src', folder: true },
        { value: 'p', text: 'package.json', meta: '1 KB' },
        { value: 'docs', text: 'docs', folder: true },
      ];
      button('Descending', () => {
        s.sortDirection = s.sortDirection === 'asc' ? 'desc' : 'asc';
      });
    },
    code: "s.items = [{ value: 'r', text: 'readme.md', meta: '2 KB' }, { value: 'src', text: 'src', folder: true }, { value: 'p', text: 'package.json', meta: '1 KB' }, { value: 'docs', text: 'docs', folder: true }];\nbutton('Descending', () => { s.sortDirection = s.sortDirection === 'asc' ? 'desc' : 'asc'; });",
  },
);
