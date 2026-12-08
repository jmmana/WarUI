import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A05-F09',
  'Connection to dropdowns and pickers',
  'The same list box serves as the popup of a picker.',
  {
    attributes: [
      ['label', 'Choose a fruit'],
      ['value', 'apple'],
    ],
    setup: ({ s, stage, button, el }) => {
      const toggle = button('Fruit: apple ▾', () => {
        popup.hidden = !popup.hidden;
        if (!popup.hidden) s.focus();
      });
      const popup = el('div');
      popup.hidden = true;
      popup.append(s);
      stage.append(popup);
      s.addEventListener('war-change', () => {
        toggle.textContent = `Fruit: ${s.value.join()} ▾`;
        popup.hidden = true;
        toggle.focus();
      });
    },
    code: "const toggle = button('Fruit: apple ▾', () => { popup.hidden = !popup.hidden; if (!popup.hidden) s.focus(); });\nconst popup = el('div');\npopup.hidden = true;\npopup.append(s);\nstage.append(popup);\ns.addEventListener('war-change', () => { toggle.textContent = `Fruit: ${s.value.join()} ▾`; popup.hidden = true; toggle.focus(); });",
  },
);
