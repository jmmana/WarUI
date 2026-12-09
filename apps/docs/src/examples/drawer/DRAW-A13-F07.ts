import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A13-F07',
  title: 'Native Web Component <war-drawer>',
  description: 'Use the custom element with attributes and events.',
  expected: 'Open it and watch the DOM events.',
  attributes: [
    ['placement', 'left'],
    ['heading', 'Plain HTML'],
  ],
});
