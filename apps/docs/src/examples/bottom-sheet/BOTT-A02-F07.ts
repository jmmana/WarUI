import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A02-F07',
  title: 'Top clearance and system insets',
  expected:
    'Top clearance lowers the tallest height; the footer keeps the bottom safe area, which you can switch off.',
  props: { snapPoints: '100%', topClearance: 96 },
  controls: [
    { type: 'checkbox', name: 'safeArea', label: 'Safe area', default: true },
  ],
});
