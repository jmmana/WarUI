import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A02-F03',
  'Embedded players and iframes',
  'An embed loads in a sandboxed frame with the given aspect ratio.',
  {
    setup: ({ s, button }) => {
      s.items = [
        {
          type: 'iframe',
          src: URL.createObjectURL(
            new Blob(
              [
                '<h1>Embedded page</h1><button onclick="this.textContent=\'clicked\'">Click</button>',
              ],
              { type: 'text/html' },
            ),
          ),
          sandbox: 'allow-scripts',
          aspectRatio: '4 / 3',
          alt: 'Embedded page',
        },
      ];
    },
    code: "s.items = [{ type: 'iframe', src: URL.createObjectURL(new Blob(['<h1>Embedded page</h1><button onclick=\"this.textContent=\\'clicked\\'\">Click</button>'], { type: 'text/html' })), sandbox: 'allow-scripts', aspectRatio: '4 / 3', alt: 'Embedded page' }];",
  },
);
