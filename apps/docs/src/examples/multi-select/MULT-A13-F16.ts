import {
  warMultiSelectExample,
  press,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A13-F16',
  'Outside-click ignore list and nested layers',
  'outsideIgnore lists selectors or elements whose presses do not dismiss the panel.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Bravo'];
      f.outsideIgnore = ['.companion-toolbar'];
      const toolbar = f.ownerDocument.createElement('div');
      toolbar.className = 'companion-toolbar';
      toolbar.textContent = 'Companion toolbar';
      f.after(toolbar);
      f.show();
    },
    actions: [
      ['Press the toolbar', (f) => press(f, '.companion-toolbar')],
      ['Press outside', (f) => press(f, 'body')],
    ],
  },
);
