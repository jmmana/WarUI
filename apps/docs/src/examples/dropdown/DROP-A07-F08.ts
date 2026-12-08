import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A07-F08',
  'Group and separator semantics',
  'Groups are named and separators are exposed.',
  {
    setup: ({ drop, log, button }) => {
      drop.items = [
        { id: 'a', label: 'Cut', group: 'Edit' },
        { id: 's', label: '', type: 'separator', group: 'Edit' },
        { id: 'b', label: 'Zoom', group: 'View' },
      ];
      button('Outline', () => {
        for (const group of drop.shadowRoot!.querySelectorAll('[role="group"]'))
          log(`group "${group.getAttribute('aria-label')}"`);
      });
    },
    code: "drop.items = [{ id: 'a', label: 'Cut', group: 'Edit' }, { id: 's', label: '', type: 'separator', group: 'Edit' }, { id: 'b', label: 'Zoom', group: 'View' }];\nbutton('Outline', () => {\n  for (const group of drop.shadowRoot!.querySelectorAll('[role=\"group\"]')) log(`group \"${group.getAttribute('aria-label')}\"`);\n});",
  },
);
