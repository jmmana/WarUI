import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { check } from '../../lib/element-example.js';

export default warComboBoxExample(
  'COMB-A06-F19',
  'Bottom-Sheet Mode with Drag Gestures',
  'popup-mode=bottomSheet opens a sheet at 50% height with a drag handle and a backdrop. Drag the handle to snap to 95%, or swipe down to dismiss.',
  [['popup-mode', 'bottomSheet']],
  {
    controls: [
      check('dismiss', 'Dismiss on swipe', true),
      check('backdrop', 'Backdrop', true),
    ],
    setup: (box, values) => {
      box.sheetSnapPoints = [0.5, 0.95];
      box.sheetInitialSnap = 0.5;
      box.sheetDismissOnSwipe = values.dismiss !== false;
      box.sheetBackdrop = values.backdrop !== false;
      box.addEventListener('war-sheet-snap-change', (e) => {
        box.title = `snap ${(e as CustomEvent<{ snap: number }>).detail.snap}`;
      });
    },
    actions: [['Snap to 95%', (box) => box.snapSheetTo(0.95)]],
  },
);
