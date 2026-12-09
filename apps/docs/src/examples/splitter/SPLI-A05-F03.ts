import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A05-F03',
  'Charts and editors that need resize',
  'war-pane-resize tells a canvas when to redraw at its new size.',
  {
    setup: ({ s, log, button, el }) => {
      const canvas = el('canvas', '', {
        'aria-label': 'Bar chart',
      }) as HTMLCanvasElement;
      const holder = el('div', '', { 'data-title': 'Chart' });
      holder.append(canvas);
      s.lastElementChild!.replaceWith(holder);
      s.addEventListener('war-pane-resize', (event) => {
        const d = (event as CustomEvent<{ pane: number; width: number }>)
          .detail;
        if (d.pane !== 1) return;
        canvas.width = Math.max(50, d.width - 24);
        canvas.height = 120;
        const paint = canvas.getContext('2d');
        [40, 90, 65, 110].forEach((h, i) =>
          paint?.fillRect((i * canvas.width) / 4, 120 - h, canvas.width / 5, h),
        );
        log(`redrawn at ${canvas.width}px`);
      });
      button('Resize', () => {
        s.nudge(0, 80);
      });
    },
    code: "const canvas = el('canvas', '', { 'aria-label': 'Bar chart' }) as HTMLCanvasElement;\nconst holder = el('div', '', { 'data-title': 'Chart' });\nholder.append(canvas);\ns.lastElementChild!.replaceWith(holder);\ns.addEventListener('war-pane-resize', (event) => {\n  const d = (event as CustomEvent<{ pane: number; width: number }>).detail;\n  if (d.pane !== 1) return;\n  canvas.width = Math.max(50, d.width - 24);\n  canvas.height = 120;\n  const paint = canvas.getContext('2d');\n  [40, 90, 65, 110].forEach((h, i) => paint?.fillRect((i * canvas.width) / 4, 120 - h, canvas.width / 5, h));\n  log(`redrawn at ${canvas.width}px`);\n});\nbutton('Resize', () => { s.nudge(0, 80); });",
  },
);
