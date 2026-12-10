import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A11-F06',
  'Lazy loading of features',
  'Loads rarely used features, such as export, zoom and editors, only when first needed, and shows a placeholder meanwhile, so the base component stays small.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.loadFeature = () => Promise.resolve(() => 'Feature loaded on demand');
      button('useFeature()', async () => {
        log('loading...');
        log(await s.useFeature());
      });
    },
    code: "s.loadFeature = () => Promise.resolve(() => 'Feature loaded on demand');\nbutton('useFeature()', async () => { log('loading...'); log(await s.useFeature()); });",
  },
);
