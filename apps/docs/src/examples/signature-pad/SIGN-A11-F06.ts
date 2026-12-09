import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A11-F06',
  'Lazy loading of features',
  'loadFeature fetches extra behaviour the first time it is used.',
  {
    setup: async ({ s, log, button }) => {
      let fetched = 0;
      s.loadFeature = async () => {
        fetched++;
        return (host) => `report for ${host.tagName.toLowerCase()}`;
      };
      button('Use the feature', async () => {
        log(await s.useFeature());
        log(`fetched ${fetched} time(s)`);
      });
    },
    code: "let fetched = 0;\ns.loadFeature = async () => { fetched++; return (host) => `report for ${host.tagName.toLowerCase()}`; };\nbutton('Use the feature', async () => { log(await s.useFeature()); log(`fetched ${fetched} time(s)`); });",
  },
);
