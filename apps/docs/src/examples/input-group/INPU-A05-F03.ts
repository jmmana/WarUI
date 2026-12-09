import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A05-F03',
  'URL and domain field',
  'A typed protocol is removed from the host and added once.',
  {
    attributes: [
      ['label', 'Website'],
      ['pattern', 'url'],
    ],
    setup: ({ g, log }) => {
      g.protocols = ['https://', 'http://', 'ftp://'];
      g.addEventListener('war-change', () => log(g.value));
    },
    code: "g.protocols = ['https://', 'http://', 'ftp://'];\ng.addEventListener('war-change', () => log(g.value));",
  },
);
