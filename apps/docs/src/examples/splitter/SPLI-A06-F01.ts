import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A06-F01',
  'Master and detail layout',
  'Choosing an item on the left fills the detail on the right.',
  {
    setup: ({ s, log, button, el }) => {
      const list = el('div', '', { 'data-title': 'Mail', 'data-size': '35%' });
      const detail = el('div', 'Choose a message', { 'data-title': 'Message' });
      for (const name of ['Invoice', 'Meeting', 'Welcome']) {
        const item = el('button', name, {
          type: 'button',
          style: 'display:block',
        });
        item.addEventListener('click', () => {
          detail.textContent = `${name}: full text of the message`;
          log(detail.textContent);
        });
        list.append(item);
      }
      s.replaceChildren(list, detail);
      button('Open Meeting', () => (list.children[1] as HTMLElement).click());
    },
    code: "const list = el('div', '', { 'data-title': 'Mail', 'data-size': '35%' });\nconst detail = el('div', 'Choose a message', { 'data-title': 'Message' });\nfor (const name of ['Invoice', 'Meeting', 'Welcome']) { const item = el('button', name, { type: 'button', style: 'display:block' }); item.addEventListener('click', () => { detail.textContent = `${name}: full text of the message`; log(detail.textContent); }); list.append(item); }\ns.replaceChildren(list, detail);\nbutton('Open Meeting', () => (list.children[1] as HTMLElement).click());",
  },
);
