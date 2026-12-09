import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A05-F07',
  'Menu bar with several dropdowns',
  'Open one menu, then move to a neighbour: it opens straight away. Left and right arrows move across the bar.',
  {
    attributes: [
      ['menu-bar', 'editor'],
      ['placeholder', 'File'],
    ],
    setup: ({ drop, stage, el, button }) => {
      stage.setAttribute('role', 'menubar');
      stage.setAttribute('aria-label', 'Editor');
      const make = (label: string, ...ids: string[]) => {
        const node = el('war-dropdown', '', {
          'menu-bar': 'editor',
          placeholder: label,
        }) as typeof drop;
        node.items = ids.map((id) => ({ id: id.toLowerCase(), label: id }));
        return node;
      };
      const edit = make('Edit', 'Undo', 'Redo', 'Cut');
      const view = make('View', 'Zoom in', 'Zoom out');
      const off = make('Disabled', 'Never');
      off.disabled = true;
      drop.after(edit, off, view);
      const toggle = button('hoverSwitch: on', () => {
        drop.hoverSwitch = !drop.hoverSwitch;
        for (const node of [edit, view, off])
          node.hoverSwitch = drop.hoverSwitch;
        toggle.textContent = `hoverSwitch: ${drop.hoverSwitch ? 'on' : 'off'}`;
      });
    },
    code: '// every dropdown with the same menu-bar name joins the bar\n<war-dropdown menu-bar="editor" placeholder="Edit"></war-dropdown>\ndrop.hoverSwitch = false; // neighbours then open only on click',
  },
);
