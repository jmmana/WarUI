import { dashboardRenderContent } from '@warlockcode/warui-core';
import { dashboardExample, sel, statusLine } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A02-F10',
  title: 'Template Content',
  description: 'Content from a template with {{ }} slots.',
  expectedBehavior:
    'Placeholders resolve nested paths; missing values render empty.',
  controls: [sel('name', 'name', ['Ana', 'Luis'])],
  api: [
    {
      kind: 'Function',
      name: 'dashboardRenderContent',
      type: '(template, ctx) => string',
      description: 'Fills a template.',
    },
  ],
  code: `dashboardRenderContent('Hello {{user.name}}', { user: { name: 'Ana' } });`,
  render(target, v, doc) {
    target.append(
      statusLine(
        doc,
        dashboardRenderContent('Hello {{user.name}}, {{missing}}done', {
          user: { name: String(v.name) },
        }),
      ),
    );
  },
});
