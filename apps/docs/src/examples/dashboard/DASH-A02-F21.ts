import { dashboardGuardContent } from '@warlockcode/warui-core';
import { dashboardExample, lines, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A02-F21',
  title: 'Per-Panel Error Boundary and Fallback',
  description: 'A failing panel shows a fallback and does not affect others.',
  expectedBehavior:
    'The thrown message is passed to the fallback; healthy panels render normally.',
  controls: [toggle('fail', 'Panel throws', true)],
  api: [
    {
      kind: 'Function',
      name: 'dashboardGuardContent',
      type: '(render, fallback) => { html, failed }',
      description: 'Error boundary.',
    },
  ],
  code: `dashboardGuardContent(render, (e) => \`Error: \${e}\`);`,
  render(target, v, doc) {
    const bad = dashboardGuardContent(
      () => {
        if (v.fail) throw new Error('Render failed');
        return 'ok';
      },
      (e) => `Fallback: ${e}`,
    );
    const good = dashboardGuardContent(
      () => 'ok',
      () => '',
    );
    target.append(
      lines(doc, 'Panels', [JSON.stringify(bad), JSON.stringify(good)]),
    );
  },
});
