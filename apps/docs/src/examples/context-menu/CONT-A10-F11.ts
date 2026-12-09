import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A10-F11',
  'Form-safe menu items',
  'Choosing an item never submits the surrounding form.',
  {
    setup: ({ menu, stage, log, el }) => {
      const form = el('form');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        log('SUBMITTED');
      });
      form.append(menu);
      stage.append(form);
    },
    code: "const form = el('form');\nform.addEventListener('submit', (e) => { e.preventDefault(); log('SUBMITTED'); });\nform.append(menu);\nstage.append(form);",
  },
);
