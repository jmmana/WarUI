import type { Example } from '../../lib/examples.js';
import { mountPageDemo } from './_demo/page-demo.js';

const source =
  "const goal = { id: 0, subject: 'Monthly target', owner: 'Team', amount: 450 };\nlet pinned = true;\nconst { demo } = mountPageDemo(target, {\n  paging: { paginationPageSize: 50 },\n  view: { pinnedTopRows: () => (pinned ? [goal] : []) },\n});\ndemo.toggle('Pin target row', true, (on) => {\n  pinned = on;\n  demo.refresh();\n});";

export default {
  featureId: 'GRID-A19-F09',
  title: 'Pinned top rows',
  description:
    'Keeps one or more rows fixed below the header while the body scrolls and pages change. This is useful for reference rows, targets or a highlighted record that must stay visible.',
  expectedBehavior:
    'The target row stays under the header while scrolling and paging.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'pinnedTopRows',
      description: 'Rows kept under the header.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const goal = {
      id: 0,
      subject: 'Monthly target',
      owner: 'Team',
      amount: 450,
    };
    let pinned = true;
    const { demo } = mountPageDemo(target, {
      paging: { paginationPageSize: 50 },
      view: { pinnedTopRows: () => (pinned ? [goal] : []) },
    });
    demo.toggle('Pin target row', true, (on) => {
      pinned = on;
      demo.refresh();
    });
  },
} satisfies Example;
