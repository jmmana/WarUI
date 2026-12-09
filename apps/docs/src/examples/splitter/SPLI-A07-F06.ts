import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A07-F06',
  'Item-level semantics',
  'Each pane is a named group.',
  {
    setup: ({ s, log, button, el }) => {
      s.replaceChildren(
        ...['Nav', 'Main', 'Info'].map((name) =>
          el('div', `${name} content`, {
            'data-title': name,
            'data-min': '60px',
            'data-collapsible': '',
          }),
        ),
      );
      button('Read', async () => {
        await s.updateComplete;
        log(
          [...s.shadowRoot!.querySelectorAll('.pane')]
            .map(
              (p) =>
                `${p.getAttribute('role')} ${p.getAttribute('aria-label')}`,
            )
            .join(', '),
        );
      });
    },
    code: "s.replaceChildren(...['Nav', 'Main', 'Info'].map((name) => el('div', `${name} content`, { 'data-title': name, 'data-min': '60px', 'data-collapsible': '' })));\nbutton('Read', async () => { await s.updateComplete; log([...s.shadowRoot!.querySelectorAll('.pane')].map((p) => `${p.getAttribute('role')} ${p.getAttribute('aria-label')}`).join(', ')); });",
  },
);
