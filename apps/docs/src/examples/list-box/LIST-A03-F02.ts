import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A03-F02',
  'Filter modes',
  'Contains, starts-with or fuzzy matching over the chosen fields.',
  {
    attributes: [
      ['label', 'Modes'],
      ['searchable', true],
    ],
    setup: ({ s, button }) => {
      s.searchFields = ['text', 'family'];
      for (const mode of ['contains', 'starts-with', 'fuzzy'] as const)
        button(mode, () => {
          s.filterMode = mode;
        });
      button('Query "pc"', () => s.search('pc'));
    },
    code: "s.searchFields = ['text', 'family'];\nfor (const mode of ['contains', 'starts-with', 'fuzzy'] as const) button(mode, () => { s.filterMode = mode; });\nbutton('Query \"pc\"', () => s.search('pc'));",
  },
);
