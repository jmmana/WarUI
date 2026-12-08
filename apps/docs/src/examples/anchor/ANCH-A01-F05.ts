import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A01-F05',
  'Hash and URL synchronisation',
  'update-hash writes the section to the address bar, replacing or pushing history.',
  {
    setup: ({ d, log, button }) => {
      d.updateHash = true;
      button('Push history entries', () => {
        d.historyMode = 'push';
        log('historyMode: push');
      });
      button('Show the hash', () => log(window.location.hash || '(no hash)'));
    },
    code: "d.updateHash = true;\nbutton('Push history entries', () => { d.historyMode = 'push'; log('historyMode: push'); });\nbutton('Show the hash', () => log(window.location.hash || '(no hash)'));",
  },
);
