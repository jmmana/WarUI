// Writes one tiny example file per planned WarVirtualScroller ID that has a spec.
// The spec tables in src/lib/virtual-scroller-specs-aNN.ts hold the real content.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../src/', import.meta.url));
const ids = new Set();
for (const file of readdirSync(`${root}lib`))
  if (/^virtual-scroller-specs-a\d\d\.ts$/u.test(file))
    for (const match of readFileSync(`${root}lib/${file}`, 'utf8').matchAll(/'(VIRT-A\d\d-F\d\d)'/gu))
      ids.add(match[1]);
mkdirSync(`${root}examples/virtual-scroller`, { recursive: true });
for (const id of [...ids].sort())
  writeFileSync(
    `${root}examples/virtual-scroller/${id}.ts`,
    `import { virtualScrollerExample } from '../../lib/virtual-scroller-example.js';\n\nexport default virtualScrollerExample('${id}');\n`,
  );
console.log(`${ids.size} examples`);
