import { dashboardRenderContent } from '@warlockcode/warui-core';
import { dashboardExample, num, statusLine } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A02-F11',
  title: 'Render-Function Content',
  description: 'Content produced by a function of the context.',
  expectedBehavior:
    'The function receives the context each render and its string result is used.',
  controls: [num('n', 'n', 3, 0, 9)],
  api: [
    {
      kind: 'Function',
      name: 'dashboardRenderContent',
      type: '(fn, ctx) => string',
      description: 'Calls the render function.',
    },
  ],
  code: `dashboardRenderContent((c) => \`Count \${c.n}\`, { n: 3 });`,
  render(target, v, doc) {
    target.append(
      statusLine(
        doc,
        dashboardRenderContent((c) => `Count ${String(c['n'])}`, {
          n: Number(v.n),
        }),
      ),
    );
  },
});
