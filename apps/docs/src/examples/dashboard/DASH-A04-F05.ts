import { dashboardPixelLimitsToCells } from '@warlockcode/warui-core';
import { dashboardExample, statusLine, num } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A04-F05',
  title: 'Min/max size in pixels',
  description: 'Widgets can also declare pixel bounds (minWidthPx, maxWidthPx, minHeightPx, maxHeightPx). Pixel bounds are converted to cells using the current cell size and gap. When cell and pixel bounds are combined, the most restrictive one wins, which keeps widgets readable across container sizes.',
  expectedBehavior: 'The helper returns the result the dashboard uses for this behaviour.',
  controls: [num('min', 'min width px', 200, 50, 600)],
  api: [{ kind: 'Function', name: 'dashboardPixelLimitsToCells', type: '(...) => result', description: 'Pure helper exported from the core package.' }],
  code: `dashboardPixelLimitsToCells({ minWidth: Number(v.min) }, { width: 90, height: 60, gapX: 10, gapY: 10 })`,
  render(target, v, doc) {
    const r = dashboardPixelLimitsToCells({ minWidth: Number(v.min) }, { width: 90, height: 60, gapX: 10, gapY: 10 });
    target.append(statusLine(doc, JSON.stringify(r)));
  },
});
