import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A09-F06',
  'Numbering systems and digits',
  'numbering-system changes the digits of the size values.',
  {
    attributes: [['show-size', true]],
    setup: ({ s, log, button }) => {
      const read = () =>
        log(
          s
            .shadowRoot!.querySelector('[role=separator]')!
            .getAttribute('aria-valuetext'),
        );
      for (const system of ['latn', 'arab', 'deva'])
        button(system, async () => {
          s.numberingSystem = system;
          await s.updateComplete;
          read();
        });
    },
    code: "const read = () => log(s.shadowRoot!.querySelector('[role=separator]')!.getAttribute('aria-valuetext'));\nfor (const system of ['latn', 'arab', 'deva']) button(system, async () => { s.numberingSystem = system; await s.updateComplete; read(); });",
  },
);
