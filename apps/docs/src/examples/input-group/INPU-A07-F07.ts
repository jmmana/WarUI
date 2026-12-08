import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A07-F07',
  'Pointer-free alternatives',
  'Every pointer action also works from the keyboard.',
  {
    attributes: [
      ['label', 'Quantity'],
      ['steppers', true],
      ['clearable', true],
      ['copyable', true],
    ],
    setup: ({ g, stage, log, el }) => {
      g.inputs = [{ name: 'value', type: 'number', value: '2' }];
      g.shortcuts = {
        'alt+arrowup': 'increase',
        'alt+arrowdown': 'decrease',
        'alt+x': 'clear',
        'alt+c': 'copy',
      };
      g.writeClipboard = async (text) => log(`copy ${text}`);
      stage.append(
        el('p', 'Tab to the buttons, or use Alt+Up, Alt+Down, Alt+X, Alt+C.'),
      );
    },
    code: "g.inputs = [{ name: 'value', type: 'number', value: '2' }];\ng.shortcuts = { 'alt+arrowup': 'increase', 'alt+arrowdown': 'decrease', 'alt+x': 'clear', 'alt+c': 'copy' };\ng.writeClipboard = async (text) => log(`copy ${text}`);\nstage.append(el('p', 'Tab to the buttons, or use Alt+Up, Alt+Down, Alt+X, Alt+C.'));",
  },
);
