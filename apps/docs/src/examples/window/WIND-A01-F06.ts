import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A01-F06',
  title: 'Modal and non-modal modes',
  description:
    'A modal blocks its surroundings behind a backdrop; a tool window leaves them usable.',
  expected: 'Toggle modal: the stage button is blocked only while modal.',
  controls: [
    { name: 'modal', label: 'Modal', type: 'checkbox', default: true },
  ],
  setup: ({ win, stage, log, values }) => {
    const behind = stage.ownerDocument.createElement('button');
    behind.textContent = 'Button behind the window';
    behind.addEventListener('click', () => log('clicked behind'));
    stage.prepend(behind);
    win.modal = values.modal !== false;
    void win.close().then(() => win.show());
  },
});
