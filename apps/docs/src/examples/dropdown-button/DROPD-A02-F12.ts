import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A02-F12',
  'Context actions and row menus',
  'One menu per table row, drawn in the top layer so the scrolling table does not clip it.',
  {
    setup: ({ d, stage, el, make }) => {
      d.remove();
      const box = el('div', '', {
        'data-demo': '',
        style: 'max-block-size:8rem;overflow:auto;inline-size:20rem',
      });
      stage.append(box);
      for (const name of [
        'report.pdf',
        'budget.xlsx',
        'notes.txt',
        'photo.png',
      ]) {
        const row = el('div', '', {
          style: 'display:flex;justify-content:space-between;padding:.25rem',
        });
        const menu = make({ label: `Actions for ${name}` });
        menu.primaryIcon = '⋮';
        menu.iconOnly = true;
        menu.appearance = 'ghost';
        row.append(el('span', name), menu);
        box.append(row);
      }
    },
    code: "d.remove();\nconst box = el('div', '', { 'data-demo': '', style: 'max-block-size:8rem;overflow:auto;inline-size:20rem' });\nstage.append(box);\nfor (const name of ['report.pdf', 'budget.xlsx', 'notes.txt', 'photo.png']) {\n  const row = el('div', '', { style: 'display:flex;justify-content:space-between;padding:.25rem' });\n  const menu = make({ label: `Actions for ${name}` });\n  menu.primaryIcon = '⋮';\n  menu.iconOnly = true;\n  menu.appearance = 'ghost';\n  row.append(el('span', name), menu);\n  box.append(row);\n}",
  },
);
