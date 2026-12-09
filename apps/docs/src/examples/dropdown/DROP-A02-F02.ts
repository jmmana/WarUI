import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A02-F02',
  'Link items',
  'Real links: they navigate, and middle click opens a new tab.',
  {
    setup: ({ drop }) => {
      drop.items = [
        { id: 'docs', label: 'This page', href: '#docs' },
        {
          id: 'gh',
          label: 'GitHub',
          href: 'https://github.com/jmmana/WarUI',
          target: '_blank',
        },
      ];
    },
    code: "drop.items = [{ id: 'docs', label: 'This page', href: '#docs' }, { id: 'gh', label: 'GitHub', href: 'https://github.com/jmmana/WarUI', target: '_blank' }];",
  },
);
