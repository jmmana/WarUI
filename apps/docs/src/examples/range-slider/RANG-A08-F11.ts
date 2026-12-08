import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A08-F11',
  'Scoped theming and inheritance',
  'The slider follows the theme of the region around it.',
  {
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
