import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source = `await grid.runExport({ format: 'html', output: 'tab' }); // html-export`;

export default {
  featureId: 'GRID-A20-F48',
  title: 'Standalone HTML export',
  description:
    'Exports the current view as a self-contained HTML document or a table fragment with semantic markup.',
  expectedBehavior:
    'The HTML has no external dependencies, keeps grouped headers and can be styled or plain.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'exportHtml',
      description: 'Exports the view as an HTML document or string.',
    },
    {
      kind: 'Field',
      name: 'html.styled',
      description: 'Inline styles on or off.',
    },
    {
      kind: 'Field',
      name: 'html.fragment',
      description: 'Only the table element.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    const grid = createPeopleGrid(500);
    const demo = mountGridDemo(target, { grid });
    const state = { styled: true, fragment: false, groups: true };
    const result = demo.output('HTML result', 'Not exported yet', 'HTML');
    const code = demo.code('HTML output');
    demo.toggle('Styled', true, (on) => {
      state.styled = on;
    });
    demo.toggle('Table only', false, (on) => {
      state.fragment = on;
    });
    demo.toggle('Grouped headers', true, (on) => {
      state.groups = on;
    });
    demo.button('Export HTML', async () => {
      const out = await grid.runExport({
        format: 'html',
        output: 'string',
        html: {
          styled: state.styled,
          fragment: state.fragment,
          title: 'People',
        },
        ...(state.groups && {
          headerGroups: [
            { id: 'person', header: 'Person', children: ['name', 'age'] },
          ],
        }),
      } as never);
      const text = out.text ?? '';
      result.value = `${text.length} characters; styled: ${text.includes('<style>') ? 'yes' : 'no'}; colspan: ${text.includes('colspan') ? 'yes' : 'no'}; external requests: ${/https?:\/\//u.test(text) ? 'yes' : 'none'}`;
      code.textContent = text.slice(0, 700);
    });
  },
} satisfies Example;
