import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A07-F10',
  'Locale-aware sorting and labels',
  'Sorts and groups text by locale rules, including accents and alphabets, and shortens long labels with locale-aware abbreviations. The locale can be set per WarGridSystem.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      const labels = ['Zebra', 'Árbol', 'Ñandú', 'Oso', 'Ala'];
      button('Sort in English', () => {
        s.locale = 'en';
        log(s.sortLabels(labels).join(', '));
      });
      button('Sort in Swedish', () => {
        s.locale = 'sv';
        log(s.sortLabels(['Zebra', 'Ärlig', 'Öl', 'Apa', 'Å']).join(', '));
      });
      button('Abbreviate', () => {
        s.abbreviate = true;
        log(s.format(1500000));
      });
    },
    code: "const labels = ['Zebra', '\u00c1rbol', '\u00d1and\u00fa', 'Oso', 'Ala'];\nbutton('Sort in English', () => { s.locale = 'en'; log(s.sortLabels(labels).join(', ')); });\nbutton('Sort in Swedish', () => { s.locale = 'sv'; log(s.sortLabels(['Zebra', '\u00c4rlig', '\u00d6l', 'Apa', '\u00c5']).join(', ')); });\nbutton('Abbreviate', () => { s.abbreviate = true; log(s.format(1500000)); });",
  },
);
