import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A30-F08',
  'Browser back/forward restoration',
  'With push history every change adds an entry; Back and Forward restore it.',
  {
    attributes: [
      ['label', 'Region'],
      ['multiple', true],
    ],
    options: ['north', 'south', 'east', 'west'],
    props: { persistKey: 'region', persistAdapter: 'url', historyMode: 'push' },
    state: () => `query string: ${location.search || '(empty)'}`,
    events: ['war-state-restore'],
    actions: {
      Back: () => history.back(),
      Forward: () => history.forward(),
    },
  },
);
