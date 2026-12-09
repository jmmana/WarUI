import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A06-F06',
  title: 'Small screens',
  description:
    'Below a breakpoint the window becomes a full sheet and keeps its normal bounds.',
  expected: 'Toggle the breakpoint to see the sheet and the way back.',
  attributes: [['sheet-below', '600']],
  windows: [{ heading: 'Details', buttons: 'close' }],
  setup: ({ win, button }) => {
    const back = win.ownerDocument.createElement('button');
    back.slot = 'actions';
    back.textContent = '‹ Back';
    back.addEventListener('click', () => void win.close('user'));
    win.append(back);
    button('Simulate small screen', () => {
      win.sheetBelow = win.sheetBelow ? 0 : 100000;
      void win.updateComplete.then(() => win.refit());
    });
  },
});
