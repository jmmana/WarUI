import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A03-F12',
  'Layout transitions',
  'The animate attribute eases programmatic layout changes.',
  {
    attributes: [['animate', true]],
    setup: ({ s, log, button }) => {
      button('Swap sizes', () => {
        s.setSizes(['70%', '30%']);
        log(
          getComputedStyle(s.shadowRoot!.querySelector('.pane')!)
            .transitionProperty,
        );
      });
      button('Back', () => {
        s.setSizes(['30%', '70%']);
      });
      button('Without animation', () => {
        s.removeAttribute('animate');
        log('animate removed');
      });
    },
    code: "button('Swap sizes', () => { s.setSizes(['70%', '30%']); log(getComputedStyle(s.shadowRoot!.querySelector('.pane')!).transitionProperty); });\nbutton('Back', () => { s.setSizes(['30%', '70%']); });\nbutton('Without animation', () => { s.removeAttribute('animate'); log('animate removed'); });",
  },
);
