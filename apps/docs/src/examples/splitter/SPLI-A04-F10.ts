import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A04-F10',
  'Print layout',
  'Printing stacks the panes at full height without dividers. data-print-preview shows it on screen.',
  {
    setup: ({ s, log, button }) => {
      button('Preview print', () => {
        s.toggleAttribute('data-print-preview');
        log(
          getComputedStyle(s.shadowRoot!.querySelector('.panes')!)
            .flexDirection,
        );
      });
    },
    code: "button('Preview print', () => { s.toggleAttribute('data-print-preview'); log(getComputedStyle(s.shadowRoot!.querySelector('.panes')!).flexDirection); });",
  },
);
