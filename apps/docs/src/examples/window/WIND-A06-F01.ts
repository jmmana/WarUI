import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A06-F01',
  title: 'Address integration',
  description:
    'An open window is reflected in the address hash; Back closes it and links reopen it.',
  expected: 'Open it, watch the hash, then press the browser Back button.',
  attributes: [['sync-url', 'details']],
  events: ['war-open', 'war-close'],
  windows: [{ open: false, syncUrl: 'details' }],
});
