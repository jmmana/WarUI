import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A14-F17',
  title: 'Deterministic visual snapshot mode',
  description:
    'A snapshot mode combines animation-disable, fixed ids, caret hiding, scrollbar normalisation and frozen focus rings. Screenshots of the drawer are then identical across runs. The docs example shows a pixel-diff between two runs to prove it.',
  expected:
    'With snapshot mode on, the diff shows 0 changed pixels. With it off, a mid-transition capture or caret blink can show differences, which are highlighted.',
});
