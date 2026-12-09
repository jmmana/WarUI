import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A08-F05',
  'Exposed parts',
  'panes, pane, header, body, divider and grip are shadow parts.',
  {
    setup: ({ s, stage, log, button, el }) => {
      stage.append(
        el(
          'style',
          `.p-${stage.className}::part(divider) { background: rebeccapurple; } .p-${stage.className}::part(pane) { font-style: italic; }`,
        ),
      );
      button('Style the parts', () => {
        s.classList.add(`p-${stage.className}`);
      });
      button('List parts', () =>
        log(
          [
            ...new Set(
              [...s.shadowRoot!.querySelectorAll('[part]')].map((n) =>
                n.getAttribute('part'),
              ),
            ),
          ].join(', '),
        ),
      );
    },
    code: "stage.append(el('style', `.p-${stage.className}::part(divider) { background: rebeccapurple; } .p-${stage.className}::part(pane) { font-style: italic; }`));\nbutton('Style the parts', () => { s.classList.add(`p-${stage.className}`); });\nbutton('List parts', () => log([...new Set([...s.shadowRoot!.querySelectorAll('[part]')].map((n) => n.getAttribute('part')))].join(', ')));",
  },
);
