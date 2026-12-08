import type { Example } from '../../lib/examples.js';
import { mountColumnDemo, layoutColumns } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target, { columns: layoutColumns({ age: { hidden: true }, gender: { hidden: true } }) });\nconst runs = c.demo.box('Hidden column runs');\nconst list = target.ownerDocument.createElement('div');\nruns.append(list);\nc.after(() =>\n  list.replaceChildren(\n    ...c.layout.hiddenRuns().map((run) => {\n      const button = target.ownerDocument.createElement('button');\n      button.type = 'button';\n      button.className = 'wgd-btn';\n      button.textContent = `Reveal ${run.ids.join(', ')} before ${run.before ?? 'the end'}`;\n      button.addEventListener('click', () => c.layout.setVisible(run.ids, true));\n      return button;\n    }),\n  ),\n);\nc.demo.button('Hide company', () => c.layout.setVisible(['company'], false));";

export default {
  featureId: 'GRID-A08-F37',
  title: 'Hidden-column boundary indicators',
  description:
    'Headers can display a small actionable indicator where a run of hidden columns occurs. Its actions restore eligible columns from that run.',
  expectedBehavior:
    'Hiding two adjacent columns produces one indicator at their logical boundary.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'showHiddenColumnIndicators',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'getHiddenRun()',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'revealColumns()',
      description: 'Specified surface; shown here with the headless kit.',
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
    const c = mountColumnDemo(target, {
      columns: layoutColumns({
        age: { hidden: true },
        gender: { hidden: true },
      }),
    });
    const runs = c.demo.box('Hidden column runs');
    const list = target.ownerDocument.createElement('div');
    runs.append(list);
    c.after(() =>
      list.replaceChildren(
        ...c.layout.hiddenRuns().map((run) => {
          const button = target.ownerDocument.createElement('button');
          button.type = 'button';
          button.className = 'wgd-btn';
          button.textContent = `Reveal ${run.ids.join(', ')} before ${run.before ?? 'the end'}`;
          button.addEventListener('click', () =>
            c.layout.setVisible(run.ids, true),
          );
          return button;
        }),
      ),
    );
    c.demo.button('Hide company', () =>
      c.layout.setVisible(['company'], false),
    );
  },
} satisfies Example;
