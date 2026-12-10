import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A06-F18',
  title: 'Headless drawer primitives',
  description:
    'createDrawer returns state and prop getters for the trigger, content, title and close button; the markup and styles are yours.',
  expected:
    'The inspector lists the attributes of each getter; opening flips aria-expanded and data-state.',
  actions: [
    [
      'Inspect getters',
      async (_drawer, log) => {
        const { createDrawer } = await import('@warlockcode/warui');
        const headless = createDrawer({ id: 'demo' });
        const names = (props: Record<string, unknown>) =>
          Object.entries(props)
            .filter(([, value]) => typeof value !== 'function')
            .map(([key, value]) => `${key}=${String(value)}`)
            .join(' ');
        log(`trigger: ${names(headless.getTriggerProps())}`);
        log(`content: ${names(headless.getContentProps())}`);
        headless.open();
        log(`after open() trigger: ${names(headless.getTriggerProps())}`);
        log(`after open() content: ${names(headless.getContentProps())}`);
      },
    ],
  ],
});
