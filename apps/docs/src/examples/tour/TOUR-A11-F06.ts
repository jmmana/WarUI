import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A11-F06',
  'Lazy loading of features',
  'A rarely used feature is fetched on first use, with a placeholder and a fallback.',
  {
    setup: ({ s, log, button }) => {
      s.loadFeature = async () => {
        await new Promise((done) => setTimeout(done, 500));
        return () => 'Export module loaded';
      };
      button('Use feature', async () => log(await s.useFeature()));
      button('Failing loader', async () => {
        s.retry();
        s.loadFeature = () => Promise.reject(new Error('offline'));
        await s.useFeature();
        log('fallback shown');
      });
    },
    code: "s.loadFeature = async () => { await new Promise((done) => setTimeout(done, 500)); return () => 'Export module loaded'; };\nbutton('Use feature', async () => log(await s.useFeature()));\nbutton('Failing loader', async () => { s.retry(); s.loadFeature = () => Promise.reject(new Error('offline')); await s.useFeature(); log('fallback shown'); });",
  },
);
