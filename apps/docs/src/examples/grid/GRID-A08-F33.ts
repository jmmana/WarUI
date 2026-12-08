import type { Example } from '../../lib/examples.js';
import { mountColumnDemo } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target);\nconst sticky = new Map<string, 'left' | 'right'>();\nconst apply = () => {\n  for (const [id, side] of sticky) {\n    const col = c.layout.visible().findIndex((x) => x.id === id);\n    c.gridEl.querySelectorAll<HTMLElement>(`[data-col=\"${col}\"]`).forEach((cell) => {\n      cell.classList.add('pinned', `pinned-${side}`);\n      cell.style[side === 'left' ? 'insetInlineStart' : 'insetInlineEnd'] = '0px';\n    });\n  }\n};\nconst column = c.picker('Column');\nc.demo.select('Sticky edge', [['', 'None'], ['left', 'Left'], ['right', 'Right']], (side) => {\n  if (side) sticky.set(column.value, side as 'left');\n  else sticky.delete(column.value);\n  c.render();\n});\nc.after(apply);\nc.gridEl.addEventListener('scroll', () => requestAnimationFrame(apply));";

export default {
  featureId: 'GRID-A08-F33',
  title: 'Edge-sticky columns',
  description:
    'A managed column can dock to a specified inline edge once scrolled to that boundary. This column management control configures the temporary docking behavior from A06.',
  expectedBehavior:
    'The selected column docks only once its natural position crosses the chosen edge.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columnStickyEdge',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'setColumnSticky()',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'onColumnStickyChange',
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
    const c = mountColumnDemo(target);
    const sticky = new Map<string, 'left' | 'right'>();
    const apply = () => {
      for (const [id, side] of sticky) {
        const col = c.layout.visible().findIndex((x) => x.id === id);
        c.gridEl
          .querySelectorAll<HTMLElement>(`[data-col="${col}"]`)
          .forEach((cell) => {
            cell.classList.add('pinned', `pinned-${side}`);
            cell.style[
              side === 'left' ? 'insetInlineStart' : 'insetInlineEnd'
            ] = '0px';
          });
      }
    };
    const column = c.picker('Column');
    c.demo.select(
      'Sticky edge',
      [
        ['', 'None'],
        ['left', 'Left'],
        ['right', 'Right'],
      ],
      (side) => {
        if (side) sticky.set(column.value, side as 'left');
        else sticky.delete(column.value);
        c.render();
      },
    );
    c.after(apply);
    c.gridEl.addEventListener('scroll', () => requestAnimationFrame(apply));
  },
} satisfies Example;
