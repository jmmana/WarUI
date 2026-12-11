import { dashboardNormalizeDefinitions } from '@warlockcode/warui-core';
import {
  dashboardExample,
  lines,
  num,
  statusLine,
} from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A02-F05',
  title: 'Min/Max Size Constraints',
  description: 'Definitions carry minW, maxW, minH and maxH limits.',
  expectedBehavior:
    'Requested sizes are clamped into the limits and a constrained issue is reported.',
  controls: [
    num('w', 'Requested w', 10, 1, 16),
    num('h', 'Requested h', 1, 1, 10),
  ],
  api: [
    {
      kind: 'Function',
      name: 'dashboardNormalizeDefinitions',
      type: '(defs, options)',
      description: 'Clamps sizes to the definition limits.',
    },
  ],
  code: `dashboardNormalizeDefinitions([{ id: 'a', w: 10, h: 1, minW: 2, maxW: 6, minH: 2 }], { columns: 12 });`,
  render(target, v, doc) {
    const r = dashboardNormalizeDefinitions(
      [
        {
          id: 'a',
          w: Number(v.w),
          h: Number(v.h),
          minW: 2,
          maxW: 6,
          minH: 2,
          maxH: 4,
        },
      ],
      { columns: 12 },
    );
    const p = r.panels[0];
    target.append(
      statusLine(doc, `result ${p?.w}x${p?.h}`),
      lines(
        doc,
        'Issues',
        r.issues.map((i) => i.message),
      ),
    );
  },
});
