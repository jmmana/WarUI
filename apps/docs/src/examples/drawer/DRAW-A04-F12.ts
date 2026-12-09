import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A04-F12',
  title: 'Gesture lifecycle events and cancellable start',
  description: 'war-swipe-start can be cancelled.',
  expected: 'With the veto on, dragging does nothing.',
  attributes: [['swipe-to-close', true]],
  actions: [
    [
      'Veto next swipes',
      (d, log) => {
        d.addEventListener('war-swipe-start', (event) =>
          event.preventDefault(),
        );
        log('veto added');
      },
    ],
  ],
});
