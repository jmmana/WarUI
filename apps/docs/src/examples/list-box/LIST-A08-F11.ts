import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A08-F11',
  'Scoped theming and inheritance',
  'The list follows the theme of the region around it.',
  {
    attributes: [
      ['label', 'Scoped'],
      ['value', 'apple'],
    ],
    setup: ({ s, stage, button, el }) => {
      const region = el('div', '', { 'data-war-theme': 'dark' });
      stage.append(region);
      region.append(s);
      button('Region light', () => {
        region.setAttribute('data-war-theme', 'light');
        s.requestUpdate();
      });
      button('Region dark', () => {
        region.setAttribute('data-war-theme', 'dark');
        s.requestUpdate();
      });
    },
    code: "const region = el('div', '', { 'data-war-theme': 'dark' });\nstage.append(region);\nregion.append(s);\nbutton('Region light', () => { region.setAttribute('data-war-theme', 'light'); s.requestUpdate(); });\nbutton('Region dark', () => { region.setAttribute('data-war-theme', 'dark'); s.requestUpdate(); });",
  },
);
