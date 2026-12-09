import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A11-F20',
  title: 'Interactive theme builder preview',
  description: 'Pick tokens and preview.',
  expected: 'The drawer reflects the chosen radius and background.',
  controls: [
    {
      name: 'data-radius',
      label: 'Radius',
      type: 'select',
      default: '0px',
      options: [
        { value: '0px', label: '0px' },
        { value: '0.75rem', label: '0.75rem' },
        { value: '2rem', label: '2rem' },
      ],
    },
    {
      name: 'data-background',
      label: 'Background',
      type: 'select',
      default: '#ffffff',
      options: [
        { value: '#ffffff', label: '#ffffff' },
        { value: '#fef3c7', label: '#fef3c7' },
        { value: '#dbeafe', label: '#dbeafe' },
      ],
    },
  ],
  setup: (drawer, log) => {
    drawer.style.setProperty(
      '--war-drawer-radius',
      drawer.dataset.radius ?? '',
    );
    drawer.style.setProperty(
      '--war-drawer-background',
      drawer.dataset.background ?? '',
    );
    drawer.style.setProperty('--war-drawer-color', '#111827');
    log(
      `radius ${drawer.dataset.radius}, background ${drawer.dataset.background}`,
    );
  },
});
