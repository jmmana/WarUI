import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A04-F12',
  'Pane size units and density',
  'Units mix freely and density sizes the header controls.',
  {
    setup: ({ s, log, button, el }) => {
      const sizes = () =>
        log(
          `${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`,
        );
      s.replaceChildren(
        ...[
          ['12rem', 'rem'],
          ['25%', 'percent'],
          ['1fr', 'share'],
        ].map(([size, name]) =>
          el('div', size!, {
            'data-title': name!,
            'data-size': size!,
            'data-closable': '',
          }),
        ),
      );
      button('Sizes', sizes);
      for (const density of ['compact', 'spacious'] as const)
        button(density, async () => {
          s.density = density;
          await s.updateComplete;
          log(
            `${density}: header ${Math.round(s.shadowRoot!.querySelector('.head')!.getBoundingClientRect().height)}px`,
          );
        });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\ns.replaceChildren(...[['12rem', 'rem'], ['25%', 'percent'], ['1fr', 'share']].map(([size, name]) => el('div', size!, { 'data-title': name!, 'data-size': size!, 'data-closable': '' })));\nbutton('Sizes', sizes);\nfor (const density of ['compact', 'spacious'] as const) button(density, async () => { s.density = density; await s.updateComplete; log(`${density}: header ${Math.round(s.shadowRoot!.querySelector('.head')!.getBoundingClientRect().height)}px`); });",
  },
);
