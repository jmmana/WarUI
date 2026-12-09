import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A09-F06',
  'Lazy loading of features',
  'loadItems fetches the list when it is first shown.',
  {
    setup: async ({ d, log }) => {
      d.loadItems = async () => {
        log('loading');
        await new Promise((done) => setTimeout(done, 500));
        return [{ id: 'usage', label: 'Loaded later' }];
      };
    },
    code: "d.loadItems = async () => { log('loading'); await new Promise((done) => setTimeout(done, 500)); return [{ id: 'usage', label: 'Loaded later' }]; };",
  },
);
