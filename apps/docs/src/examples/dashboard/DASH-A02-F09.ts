import { dashboardRenderContent } from '@warlockcode/warui-core';
import {
  dashboardExample,
  statusLine,
  toggle,
} from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A02-F09',
  title: 'Footer Slot',
  description: 'Panels may render a footer area below the body.',
  expectedBehavior:
    'The footer is only present when footer content exists; the chrome model keeps it out of headerless-independent layout.',
  controls: [toggle('footer', 'Footer content', true)],
  api: [
    {
      kind: 'Function',
      name: 'dashboardRenderContent',
      type: '(source, ctx) => string',
      description: 'Renders footer text with placeholders.',
    },
  ],
  code: `dashboardRenderContent('Updated {{time}}', { time: '10:00' });`,
  render(target, v, doc) {
    const text = v.footer
      ? dashboardRenderContent('Updated {{time}}', { time: '10:00' })
      : '';
    target.append(
      statusLine(doc, text === '' ? 'No footer rendered' : `Footer: ${text}`),
    );
  },
});
