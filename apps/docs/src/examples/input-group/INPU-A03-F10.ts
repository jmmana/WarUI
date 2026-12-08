import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A03-F10',
  'Keyboard shortcuts for actions',
  'Keyboard shortcuts run actions and show in the button hints.',
  {
    attributes: [
      ['label', 'Quick add'],
      ['clearable', true],
      ['copyable', true],
      ['focus-shortcut', 'alt+f'],
    ],
    setup: ({ g, log }) => {
      g.value = 'press alt+x to clear';
      g.shortcuts = { 'alt+x': 'clear', 'alt+c': 'copy' };
      g.writeClipboard = async (text) => log(`copy ${text}`);
    },
    code: "g.value = 'press alt+x to clear';\ng.shortcuts = { 'alt+x': 'clear', 'alt+c': 'copy' };\ng.writeClipboard = async (text) => log(`copy ${text}`);",
  },
);
