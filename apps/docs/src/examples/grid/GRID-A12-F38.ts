import { expandPaste } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source =
  "import { expandPaste } from '@warlockcode/warui-core';\n\nconst cells = expandPaste(block, { rows: 2, columns: 4 }, 'tile');";

export default {
  featureId: 'GRID-A12-F38',
  title: 'Paste with dimensional expansion',
  description:
    'A small block repeats over a larger selection, or the target grows.',
  expectedBehavior: 'Tile fills the selection; expand pads to the target size.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'expandPaste',
      description:
        'A small block repeats over a larger selection, or the target grows.',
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
    const doc = target.ownerDocument;
    const out = doc.createElement('pre');
    out.setAttribute('aria-live', 'polite');
    out.style.whiteSpace = 'pre-wrap';
    const bar = doc.createElement('div');
    bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:var(--war-space-sm)';
    const add = (label: string, run: () => string) => {
      const button = doc.createElement('war-button');
      button.textContent = label;
      button.addEventListener(
        'click',
        () => (out.textContent = `${label}: ${run()}`),
      );
      bar.append(button);
    };
    for (const mode of ['tile', 'expand'] as const)
      add(mode, () =>
        JSON.stringify(
          expandPaste([['a', 'b']], { rows: 2, columns: 4 }, mode),
        ),
      );
    target.replaceChildren(bar, out);
  },
} satisfies Example;
