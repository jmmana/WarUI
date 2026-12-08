import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A02-F09',
  title: 'Drag between containers',
  description:
    'A window moves to another container, keeping its state, with a drop target mark.',
  expected: 'Drag the title over the second area, or use the button.',
  events: ['war-transfer'],
  windows: [
    {
      transferTo: '[data-zone]',
      width: '200',
      height: '130',
      boundary: 'viewport',
      x: '40%',
      y: '30%',
    },
  ],
  setup: ({ win, stage, button }) => {
    const doc = stage.ownerDocument;
    const zones = ['Left screen', 'Right screen'].map((name) => {
      const zone = doc.createElement('div');
      zone.dataset.zone = '';
      zone.setAttribute('aria-label', name);
      zone.textContent = name;
      zone.style.cssText = 'position:relative;block-size:50%;border:2px solid';
      stage.append(zone);
      return zone;
    });
    win.boundary = 'parent';
    zones[0]!.append(win);
    button('Transfer', () =>
      win.transfer(win.parentElement === zones[0] ? zones[1]! : zones[0]!),
    );
    const style = doc.createElement('style');
    style.textContent = '[data-war-window-drop]{outline:4px dashed}';
    stage.append(style);
  },
});
