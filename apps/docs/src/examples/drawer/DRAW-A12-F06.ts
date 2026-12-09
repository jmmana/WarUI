import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A12-F06',
  title: 'Preload on intent',
  description: 'Start loading when the pointer or focus reaches the trigger.',
  expected: 'Hover or focus the trigger: data loads before you click.',
  setup: (drawer, log) => {
    const trigger = drawer.ownerDocument.createElement('button');
    trigger.textContent = 'Open with preload';
    let loaded = false;
    const preload = () => {
      if (loaded) return;
      loaded = true;
      drawer.append('Preloaded data');
      log('preloaded on intent');
    };
    trigger.addEventListener('pointerenter', preload);
    trigger.addEventListener('focus', preload);
    trigger.onclick = () => void drawer.show();
    drawer.ownerDocument.defaultView?.queueMicrotask(() =>
      drawer.parentElement?.prepend(trigger),
    );
  },
});
