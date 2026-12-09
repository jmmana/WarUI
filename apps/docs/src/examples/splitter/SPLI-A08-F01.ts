import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A08-F01',
  'Design tokens',
  'CSS custom properties restyle dividers, radius and background.',
  {
    setup: ({ s, log, button }) => {
      const set = (name: string, value: string) => {
        s.style.setProperty(name, value);
        log(`${name}: ${value}`);
      };
      button('Divider colour', () =>
        set('--war-splitter-divider-color', 'orange'),
      );
      button('Square corners', () => set('--war-splitter-radius', '0'));
      button('Roomy panes', () => set('--war-splitter-pane-padding', '2rem'));
      button('Height', () => set('--war-splitter-height', '14rem'));
    },
    code: "const set = (name: string, value: string) => { s.style.setProperty(name, value); log(`${name}: ${value}`); };\nbutton('Divider colour', () => set('--war-splitter-divider-color', 'orange'));\nbutton('Square corners', () => set('--war-splitter-radius', '0'));\nbutton('Roomy panes', () => set('--war-splitter-pane-padding', '2rem'));\nbutton('Height', () => set('--war-splitter-height', '14rem'));",
  },
);
