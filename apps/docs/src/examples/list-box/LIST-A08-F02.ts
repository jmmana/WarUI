import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A08-F02',
  'Light, dark and auto themes',
  'Light, dark and auto themes switch immediately.',
  {
    attributes: [
      ['label', 'Theme'],
      ['value', 'apple'],
    ],
    setup: ({ s, button }) => {
      for (const theme of ['auto', 'light', 'dark'] as const)
        button(theme, () => {
          s.theme = theme;
        });
    },
    code: "for (const theme of ['auto', 'light', 'dark'] as const) button(theme, () => { s.theme = theme; });",
  },
);
