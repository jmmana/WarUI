import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A01-F03',
  title: 'Content and footer slots',
  description:
    'A scrolling body between a fixed title bar and an optional footer.',
  expected: 'Scroll the body: the title bar and the footer stay in place.',
  windows: [
    {
      height: '240',
      content:
        '<ol><li>One</li><li>Two</li><li>Three</li><li>Four</li><li>Five</li><li>Six</li><li>Seven</li><li>Eight</li><li>Nine</li><li>Ten</li></ol><button slot="footer">Save</button><button slot="footer">Cancel</button>',
    },
  ],
});
