import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A12-F03',
  title: 'Compositor-only open and close animation',
  description: 'Only transform and opacity animate.',
  expected: 'The running transition properties are logged.',
  setup: (drawer, log) => {
    drawer.style.setProperty('--war-drawer-duration', '500ms');
    drawer.addEventListener('war-state-change', (event) => {
      if (event.detail.current !== 'opening') return;
      requestAnimationFrame(() => {
        const panel = drawer.shadowRoot?.querySelector('.panel');
        const running = panel?.getAnimations?.() ?? [];
        log(
          `animating: ${running.map((a) => (a as CSSTransition).transitionProperty).join(', ')}`,
        );
      });
    });
  },
});
