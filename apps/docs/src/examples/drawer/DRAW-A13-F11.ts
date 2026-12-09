import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A13-F11',
  title: 'Close on navigation and Back-button dismissal',
  description: 'With hash, Back closes the drawer.',
  expected:
    'Open, then press Back (or the button): it closes with reason navigation.',
  attributes: [['hash', 'panel']],
  inside: [['Go back', () => history.back()]],
});
