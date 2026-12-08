import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A08-F11',
  'Scoped theming and inheritance',
  'The viewer follows the theme of the region around it.',
  {
    setup: ({ s, stage, button, el }) => {
      const region = el('div', '', { 'data-war-theme': 'dark' });
      stage.append(region);
      region.append(s);
      button('Region light', () => {
        region.setAttribute('data-war-theme', 'light');
        s.requestUpdate();
        s.open();
      });
      button('Region dark', () => {
        region.setAttribute('data-war-theme', 'dark');
        s.requestUpdate();
        s.open();
      });
    },
    code: "const region = el('div', '', { 'data-war-theme': 'dark' });\nstage.append(region);\nregion.append(s);\nbutton('Region light', () => { region.setAttribute('data-war-theme', 'light'); s.requestUpdate(); s.open(); });\nbutton('Region dark', () => { region.setAttribute('data-war-theme', 'dark'); s.requestUpdate(); s.open(); });",
  },
);
