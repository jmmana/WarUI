import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A30-F07',
  'URL query-parameter adapter',
  'The choice is written to the address bar of this page; open that link to restore it.',
  {
    attributes: [
      ['label', 'Region'],
      ['multiple', true],
    ],
    options: ['north', 'south', 'east', 'west'],
    props: { persistKey: 'region', persistAdapter: 'url' },
    state: () => `query string: ${location.search || '(empty)'}`,
    actions: {
      Refresh: () => undefined,
      'Encoding: comma': (el) => (el.urlEncoding = 'comma'),
      'Encoding: repeat': (el) => (el.urlEncoding = 'repeat'),
    },
  },
);
