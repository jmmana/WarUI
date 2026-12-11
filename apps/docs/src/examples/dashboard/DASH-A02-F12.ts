import { dashboardChromeParts } from '@warlockcode/warui-core';
import { dashboardExample, pre, sel } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A02-F12',
  title: 'Panel Chrome Variants',
  description: 'card, flat, outlined, borderless and headerless chrome.',
  expectedBehavior:
    'Each variant maps to header, border, elevation and background flags.',
  controls: [
    sel('chrome', 'Chrome', [
      'card',
      'flat',
      'outlined',
      'borderless',
      'headerless',
    ]),
  ],
  api: [
    {
      kind: 'Function',
      name: 'dashboardChromeParts',
      type: '(chrome) => { header, border, elevated, background }',
      description: 'Parts of a chrome variant.',
    },
  ],
  code: `dashboardChromeParts('outlined');`,
  render(target, v, doc) {
    const c =
      v.chrome === 'flat' ||
      v.chrome === 'outlined' ||
      v.chrome === 'borderless' ||
      v.chrome === 'headerless'
        ? v.chrome
        : 'card';
    target.append(pre(doc, c, JSON.stringify(dashboardChromeParts(c))));
  },
});
