import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A07-F07',
  title: 'Slide offset and transform origin',
  description: 'Shorten the travel and set the scale origin.',
  expected: 'The panel moves only 4rem while scaling or fading from the top.',
  attributes: [['animation', 'slide-fade']],
  setup: (drawer, log) => {
    drawer.style.setProperty('--war-drawer-distance', '4rem');
    drawer.style.setProperty('--war-drawer-origin', 'top');
    log('--war-drawer-distance: 4rem --war-drawer-origin: top');
  },
});
