import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A08-F04',
  title: 'Toggle button aria-expanded and aria-controls wiring',
  description: 'Keep the trigger in step with war-open-change.',
  expected: 'The trigger flips aria-expanded when the drawer opens and closes.',
  attributes: [['id', 'a11y-drawer']],
  setup: (drawer, log) => {
    const trigger = drawer.ownerDocument.createElement('button');
    trigger.textContent = 'Menu';
    trigger.setAttribute('aria-controls', drawer.id);
    trigger.setAttribute('aria-expanded', 'false');
    trigger.onclick = () => void drawer.show();
    drawer.addEventListener('war-open-change', (event) => {
      trigger.setAttribute('aria-expanded', String(event.detail.open));
      log(`aria-expanded=${event.detail.open}`);
    });
    drawer.ownerDocument.defaultView?.queueMicrotask(() =>
      drawer.parentElement?.prepend(trigger),
    );
  },
});
