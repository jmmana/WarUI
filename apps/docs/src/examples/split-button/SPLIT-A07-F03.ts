import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A07-F03',
  'Built-in localized ARIA labels & UI strings (i18n dictionary)',
  'messages translates the built-in strings.',
  {
    setup: ({ d, button }) => {
      d.items = [];
      d.messages = {
        splitMore: 'Weitere Optionen',
        popoverEmpty: 'Keine Einträge',
      };
      button('Open', () => d.show());
    },
    code: "d.items = [];\nd.messages = { splitMore: 'Weitere Optionen', popoverEmpty: 'Keine Einträge' };\nbutton('Open', () => d.show());",
  },
);
