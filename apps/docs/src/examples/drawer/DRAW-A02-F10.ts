import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A02-F10',
  title: 'Async hooks with waitUntil',
  description:
    'Delay a close until a promise settles; false or a rejection cancels. hook-timeout limits the wait.',
  expected:
    'Closing takes a second and sets data-pending; the checkbox decides whether the save succeeds.',
  setup: (d) => {
    const fail = d.ownerDocument.createElement('label');
    const box = d.ownerDocument.createElement('input');
    box.type = 'checkbox';
    fail.append(box, 'Fail the save');
    d.append(fail);
    d.addEventListener('war-before-close', (e) =>
      (e as CustomEvent).detail.waitUntil(
        new Promise((resolve) => setTimeout(() => resolve(!box.checked), 1000)),
      ),
    );
  },
});
