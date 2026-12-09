import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A14-F05',
  title: 'Misconfiguration warning catalogue',
  description: 'Conflicting options are reported in dev mode.',
  expected:
    'Warnings about gestures on a docked drawer and content-behavior are logged.',
  setup: (drawer, log) => {
    void import('@warlockcode/warui').then(({ setDevMode }) => {
      const original = console.warn;
      console.warn = (message: string) => log(message);
      setDevMode(true);
      const bad = drawer.ownerDocument.createElement('war-drawer');
      bad.mode = 'permanent';
      bad.swipeToClose = true;
      bad.contentBehavior = 'push';
      bad.hidden = true;
      drawer.after(bad);
      void bad.updateComplete.then(() => {
        setDevMode(false);
        console.warn = original;
        bad.remove();
      });
    });
  },
});
