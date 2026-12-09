import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A03-F08',
  'Pane headers and toolbars',
  'data-title gives a pane a header; closable panes get maximise and close buttons, and the pane holds your own toolbar.',
  {
    setup: ({ s, log, button, el }) => {
      s.replaceChildren(
        ...['Files', 'Editor', 'Output'].map((name) =>
          el('div', `${name} content`, {
            'data-title': name,
            'data-closable': '',
            'data-min': '60px',
          }),
        ),
      );
      const bar = el('div', '', {
        role: 'toolbar',
        'aria-label': 'Editor tools',
      });
      bar.append(
        el('button', 'Format', { type: 'button' }),
        el('button', 'Run', { type: 'button' }),
      );
      s.children[1]!.prepend(bar);
      bar.addEventListener('click', (event) =>
        log((event.target as HTMLElement).textContent),
      );
      button('Press Run', () => (bar.lastElementChild as HTMLElement).click());
    },
    code: "s.replaceChildren(...['Files', 'Editor', 'Output'].map((name) => el('div', `${name} content`, { 'data-title': name, 'data-closable': '', 'data-min': '60px' })));\nconst bar = el('div', '', { role: 'toolbar', 'aria-label': 'Editor tools' });\nbar.append(el('button', 'Format', { type: 'button' }), el('button', 'Run', { type: 'button' }));\ns.children[1]!.prepend(bar);\nbar.addEventListener('click', (event) => log((event.target as HTMLElement).textContent));\nbutton('Press Run', () => (bar.lastElementChild as HTMLElement).click());",
  },
);
