import {
  warResizableBoxExample,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A09-F10',
  'Cross-browser verification',
  'The panel lists what this browser supports and runs a resize live.',
  {
    setup: async (demo) => {
      const { s, log, button, stage, el, doc } = demo;
      await s.updateComplete;
      const win = doc.defaultView!;
      const checks: [string, boolean][] = [
        ['PointerEvent', typeof win.PointerEvent === 'function'],
        ['ResizeObserver', typeof win.ResizeObserver === 'function'],
        ['adoptedStyleSheets', 'adoptedStyleSheets' in win.document],
        ['matchMedia', typeof win.matchMedia === 'function'],
      ];
      stage.append(
        el(
          'pre',
          checks
            .map(([name, ok]) => `${ok ? 'supported' : 'missing  '} ${name}`)
            .join('\n'),
        ),
      );
      button('Run compatibility check', async () => {
        const before = size(s);
        await drag(s, 'e', 40, 0);
        log(
          `resize ${before} -> ${size(s)}: ${before !== size(s) ? 'pass' : 'FAIL'}`,
        );
      });
    },
    code: "await s.updateComplete;\nconst win = doc.defaultView!;\nconst checks: [string, boolean][] = [\n  ['PointerEvent', typeof win.PointerEvent === 'function'],\n  ['ResizeObserver', typeof win.ResizeObserver === 'function'],\n  ['adoptedStyleSheets', 'adoptedStyleSheets' in win.document],\n  ['matchMedia', typeof win.matchMedia === 'function'],\n];\nstage.append(el('pre', checks.map(([name, ok]) => `${ok ? 'supported' : 'missing  '} ${name}`).join('\\n')));\nbutton('Run compatibility check', async () => {\n  const before = size(s);\n  await drag(s, 'e', 40, 0);\n  log(`resize ${before} -> ${size(s)}: ${before !== size(s) ? 'pass' : 'FAIL'}`);\n});",
  },
);
