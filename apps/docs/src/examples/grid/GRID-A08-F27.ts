import type { Example } from '../../lib/examples.js';
import { mountColumnDemo, layoutColumns } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target, {\n  groups: true,\n  columns: layoutColumns(Object.fromEntries(['name', 'age', 'gender', 'company', 'registered', 'email'].map((id) => [id, { group: 'Profile' }]))),\n});\nlet inset = 8;\nconst stick = () => {\n  const title = c.band.querySelector<HTMLElement>('button');\n  const cell = title?.parentElement;\n  if (!title || !cell) return;\n  const gone = c.gridEl.scrollLeft - cell.offsetLeft;\n  title.style.marginInlineStart = `${Math.max(0, Math.min(gone + inset, cell.offsetWidth - 120))}px`;\n};\nc.gridEl.addEventListener('scroll', stick);\nc.after(stick);\nc.demo.button('Scroll right', () => {\n  c.gridEl.scrollLeft += 200;\n  c.gridEl.dispatchEvent(new Event('scroll'));\n});\nc.demo.input('Label inset', { type: 'number', value: '8' }, (v) => {\n  inset = Number(v);\n  stick();\n});";

export default {
  featureId: 'GRID-A08-F27',
  title: 'Sticky group titles',
  description:
    'A group header label remains within the visible portion of its own group while scrolling. The group boundary limits its travel.',
  expectedBehavior:
    "The label stays visible after the group's first column leaves the viewport.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'stickyGroupLabels',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'groupLabelInset',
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
      groups: true,
      columns: layoutColumns(
        Object.fromEntries(
          ['name', 'age', 'gender', 'company', 'registered', 'email'].map(
            (id) => [id, { group: 'Profile' }],
          ),
        ),
      ),
    });
    let inset = 8;
    const stick = () => {
      const title = c.band.querySelector<HTMLElement>('button');
      const cell = title?.parentElement;
      if (!title || !cell) return;
      const gone = c.gridEl.scrollLeft - cell.offsetLeft;
      title.style.marginInlineStart = `${Math.max(0, Math.min(gone + inset, cell.offsetWidth - 120))}px`;
    };
    c.gridEl.addEventListener('scroll', stick);
    c.after(stick);
    c.demo.button('Scroll right', () => {
      c.gridEl.scrollLeft += 200;
      c.gridEl.dispatchEvent(new Event('scroll'));
    });
    c.demo.input('Label inset', { type: 'number', value: '8' }, (v) => {
      inset = Number(v);
      stick();
    });
  },
} satisfies Example;
