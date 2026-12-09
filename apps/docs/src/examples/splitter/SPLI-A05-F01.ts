import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A05-F01',
  'Scroll handling inside panes',
  'Each pane scrolls on its own and keeps its position through resizing.',
  {
    setup: ({ s, log, button, el }) => {
      s.replaceChildren(
        ...['Left', 'Right'].map((name) =>
          el(
            'div',
            Array.from({ length: 60 }, (_, i) => `${name} ${i + 1}`).join('\n'),
            { style: 'white-space:pre', 'data-title': name },
          ),
        ),
      );
      const body = () => s.shadowRoot!.querySelector<HTMLElement>('.body')!;
      button('Scroll the left pane', async () => {
        await s.updateComplete;
        body().scrollTop = 200;
        log(`left scrollTop ${body().scrollTop}`);
      });
      button('Resize', async () => {
        s.nudge(0, 60);
        await s.updateComplete;
        log(`left scrollTop ${body().scrollTop}`);
      });
    },
    code: "s.replaceChildren(...['Left', 'Right'].map((name) => el('div', Array.from({ length: 60 }, (_, i) => `${name} ${i + 1}`).join('\\n'), { style: 'white-space:pre', 'data-title': name })));\nconst body = () => s.shadowRoot!.querySelector<HTMLElement>('.body')!;\nbutton('Scroll the left pane', async () => { await s.updateComplete; body().scrollTop = 200; log(`left scrollTop ${body().scrollTop}`); });\nbutton('Resize', async () => { s.nudge(0, 60); await s.updateComplete; log(`left scrollTop ${body().scrollTop}`); });",
  },
);
