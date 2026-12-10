import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A13-F01',
  title: 'Headless core state machine',
  description:
    'createDrawerMachine models closed, opening, open and closing as explicit states with OPEN, CLOSE, TOGGLE and TRANSITION_END.',
  expected:
    'Each sent event logs the new state; a vetoed CLOSE keeps the state and sets blocked.',
  actions: [
    [
      'Run OPEN, TRANSITION_END, CLOSE',
      async (drawer, log) => {
        const { createDrawerMachine } = await import('@warlockcode/warui');
        let allowed = false;
        const machine = createDrawerMachine({ canClose: () => allowed });
        machine.subscribe((snapshot) =>
          log(`${snapshot.state} blocked=${snapshot.blocked}`),
        );
        machine.send('OPEN');
        machine.send('TRANSITION_END');
        machine.send('CLOSE');
        allowed = true;
        machine.send('CLOSE');
        machine.send('TRANSITION_END');
        void drawer;
      },
    ],
  ],
});
