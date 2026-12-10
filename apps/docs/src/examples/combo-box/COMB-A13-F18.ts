import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { livePanel } from '../../lib/combo-panels.js';
import { choice } from '../../lib/element-example.js';
import type { Control } from '../../lib/examples.js';

const keyboard: Control = {
  name: 'keyboard',
  label: 'Simulated keyboard height',
  type: 'number',
  default: 0,
  min: 0,
  max: 400,
};

export default warComboBoxExample(
  'COMB-A13-F18',
  'Mobile and Touch Support with Virtual Keyboard Awareness',
  'inputmode, enterkeyhint and a placement mode keep the popup above the on-screen keyboard, and a touch that scrolled the list never selects an option.',
  [['mobile-mode', 'sheet']],
  {
    controls: [
      choice('placement', 'mobilePopupPlacement', 'above', [
        'auto',
        'above',
        'fullscreen-sheet',
      ]),
      choice('inputMode', 'inputMode', 'search', ['text', 'search', 'numeric']),
      choice('hint', 'enterKeyHint', 'search', [
        'enter',
        'go',
        'search',
        'done',
      ]),
      keyboard,
    ],
    setup: (box, values) => {
      box.mobilePopupPlacement = String(
        values.placement,
      ) as typeof box.mobilePopupPlacement;
      box.inputMode = String(values.inputMode);
      box.enterKeyHint = String(values.hint);
      box.keyboardInset = Number(values.keyboard) || 0;
    },
    panel: (doc, box) =>
      livePanel(doc, box, ['war-change'], (b) => ({
        inputMode: b.inputMode,
        enterKeyHint: b.enterKeyHint,
        keyboardInset: b.keyboardInset,
        touchSelectThreshold: b.touchSelectThreshold,
      })),
  },
);
