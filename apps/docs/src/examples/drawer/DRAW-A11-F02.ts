import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A11-F02',
  title: 'Light and dark themes',
  description: 'color-scheme on a wrapper flips the theme colours.',
  expected: 'Choose dark: the panel and text invert.',
  controls: [
    {
      name: 'data-scheme',
      label: 'Theme',
      type: 'select',
      default: 'light',
      options: [
        { value: 'light', label: 'light' },
        { value: 'dark', label: 'dark' },
      ],
    },
  ],
  setup: (drawer, log) => {
    const dark = drawer.dataset.scheme === 'dark';
    drawer.style.setProperty(
      '--war-drawer-background',
      dark ? '#111827' : '#ffffff',
    );
    drawer.style.setProperty(
      '--war-drawer-color',
      dark ? '#f9fafb' : '#111827',
    );
    log(`theme: ${drawer.dataset.scheme}`);
  },
});
