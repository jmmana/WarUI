import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A01-F16',
  title: 'Header and footer offsets (clipped vs full-height)',
  description:
    'Inset tokens clip the drawer below an app bar and above a footer.',
  expected: 'Clipped leaves 3rem free above and below; full-height does not.',
  attributes: [['contained', true]],
  setup: (drawer, log) => {
    drawer.style.setProperty('--war-drawer-inset-top', '3rem');
    drawer.style.setProperty('--war-drawer-inset-bottom', '3rem');
    log('clipped');
  },
  actions: [
    [
      'Toggle full height',
      (d) => {
        const clipped =
          d.style.getPropertyValue('--war-drawer-inset-top') !== '0px';
        for (const side of ['top', 'bottom'])
          d.style.setProperty(
            `--war-drawer-inset-${side}`,
            clipped ? '0px' : '3rem',
          );
      },
    ],
  ],
  actions: [
    [
      'Toggle full height',
      (d) => {
        const clipped =
          d.style.getPropertyValue('--war-drawer-inset-top') !== '0px';
        for (const side of ['top', 'bottom'])
          d.style.setProperty(
            `--war-drawer-inset-${side}`,
            clipped ? '0px' : '3rem',
          );
      },
    ],
  ],
});
