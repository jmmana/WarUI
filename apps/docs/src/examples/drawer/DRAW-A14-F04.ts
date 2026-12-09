import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A14-F04',
  title: 'Development warning: missing accessible label',
  description: 'Dev mode warns when the drawer has no name.',
  expected: 'Open within 5 seconds: the warning is logged.',
  setup: (drawer, log) => {
    log('warnings print to the console when dev mode is on');
    void import('@warlockcode/warui').then(({ setDevMode }) => {
      const original = console.warn;
      console.warn = (message: string) => log(message);
      setDevMode(true);
      drawer.removeAttribute('label');
      drawer.label = '';
      void drawer.updateComplete.then(() =>
        setTimeout(() => {
          setDevMode(false);
          console.warn = original;
        }, 5000),
      );
    });
  },
});
