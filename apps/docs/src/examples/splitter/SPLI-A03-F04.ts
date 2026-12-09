import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A03-F04',
  'Drag to rearrange panes',
  'rearrange lets pane headers be dragged, with buttons as the keyboard way.',
  {
    attributes: [['rearrange', true]],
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
      s.rearrange = true;
      button('Move Files on', async () => {
        s.shadowRoot!.querySelector<HTMLButtonElement>(
          '[aria-label="Move Files on"]',
        )!.click();
        await s.updateComplete;
        log(`order ${s.getState().order.join(',')}`);
      });
      button('movePane(2, 0)', async () => {
        s.movePane(2, 0);
        await s.updateComplete;
        log(`order ${s.getState().order.join(',')}`);
      });
    },
    code: "s.replaceChildren(...['Files', 'Editor', 'Output'].map((name) => el('div', `${name} content`, { 'data-title': name, 'data-closable': '', 'data-min': '60px' })));\ns.rearrange = true;\nbutton('Move Files on', async () => { s.shadowRoot!.querySelector<HTMLButtonElement>('[aria-label=\"Move Files on\"]')!.click(); await s.updateComplete; log(`order ${s.getState().order.join(',')}`); });\nbutton('movePane(2, 0)', async () => { s.movePane(2, 0); await s.updateComplete; log(`order ${s.getState().order.join(',')}`); });",
  },
);
