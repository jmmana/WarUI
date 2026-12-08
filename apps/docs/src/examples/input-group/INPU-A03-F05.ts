import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A03-F05',
  'Copy to clipboard',
  'The value is copied in the chosen format and confirmed.',
  {
    attributes: [
      ['label', 'API key'],
      ['copyable', true],
      ['readonly', true],
      ['copy-format', 'Bearer {value}'],
    ],
    setup: async ({ g, log }) => {
      g.value = 'abc-123';
      g.writeClipboard = async (text) => {
        log(`copied: ${text}`);
        await navigator.clipboard
          ?.writeText(text)
          .catch(() => log('clipboard permission denied'));
      };
    },
    code: "g.value = 'abc-123';\ng.writeClipboard = async (text) => { log(`copied: ${text}`); await navigator.clipboard?.writeText(text).catch(() => log('clipboard permission denied')); };",
  },
);
