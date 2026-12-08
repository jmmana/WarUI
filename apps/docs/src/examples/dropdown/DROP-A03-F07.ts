import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A03-F07',
  'Virtual anchor and cursor positioning',
  'Right click anywhere in the box.',
  {
    attributes: [['trigger', 'manual']],
    setup: ({ drop, stage, el }) => {
      const box = el('div', 'Right click here', {
        style: 'inline-size:100%;block-size:10rem;border:1px dashed',
      });
      box.addEventListener('contextmenu', (event) => {
        event.preventDefault();
        drop.anchorPoint = { x: event.clientX, y: event.clientY };
        void drop.show('contextmenu');
      });
      drop.append(el('span', '', { slot: 'trigger' }));
      stage.append(box);
    },
    code: "const box = el('div', 'Right click here', { style: 'inline-size:100%;block-size:10rem;border:1px dashed' });\nbox.addEventListener('contextmenu', (event) => {\n  event.preventDefault();\n  drop.anchorPoint = { x: event.clientX, y: event.clientY };\n  void drop.show('contextmenu');\n});\ndrop.append(el('span', '', { slot: 'trigger' }));\nstage.append(box);",
  },
);
