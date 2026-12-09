import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A02-F08',
  'Divider appearance and hit area',
  'Tokens set the divider thickness, colour and the larger invisible hit area.',
  {
    setup: ({ s, log, button }) => {
      const set = (name: string, value: string) => {
        s.style.setProperty(name, value);
        s.requestUpdate();
        log(`${name}: ${value}`);
      };
      button('Hairline', () => set('--war-splitter-divider-size', '1px'));
      button('Thick', () => set('--war-splitter-divider-size', '14px'));
      button('Big hit area', () => set('--war-splitter-hit-area', '32px'));
      button('Colour', () => set('--war-splitter-divider-color', 'tomato'));
    },
    code: "const set = (name: string, value: string) => { s.style.setProperty(name, value); s.requestUpdate(); log(`${name}: ${value}`); };\nbutton('Hairline', () => set('--war-splitter-divider-size', '1px'));\nbutton('Thick', () => set('--war-splitter-divider-size', '14px'));\nbutton('Big hit area', () => set('--war-splitter-hit-area', '32px'));\nbutton('Colour', () => set('--war-splitter-divider-color', 'tomato'));",
  },
);
