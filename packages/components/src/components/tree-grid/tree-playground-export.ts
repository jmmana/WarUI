import { crc32 } from '../../base/crc32.js';
import type { TreePlaygroundState } from './tree-playground.js';

// ------------------------------------------------------------------- zip

/** A store-only zip archive of text files. */
export function treeZip(files: Readonly<Record<string, string>>): Uint8Array {
  const enc = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  const u16 = (n: number) => [n & 255, (n >>> 8) & 255];
  const u32 = (n: number) => [
    n & 255,
    (n >>> 8) & 255,
    (n >>> 16) & 255,
    (n >>> 24) & 255,
  ];
  offset = applyZipEntries(files, enc, u32, u16, chunks, central, offset);
  const centralSize = central.reduce((n, c) => n + c.length, 0);
  const count = Object.keys(files).length;
  const end = Uint8Array.from([
    ...u32(0x06054b50),
    ...u16(0),
    ...u16(0),
    ...u16(count),
    ...u16(count),
    ...u32(centralSize),
    ...u32(offset),
    ...u16(0),
  ]);
  const all = [...chunks, ...central, end];
  const out = new Uint8Array(all.reduce((n, c) => n + c.length, 0));
  let at = 0;
  for (const c of all) {
    out.set(c, at);
    at += c.length;
  }
  return out;
}


/** Appends the local and central records of every file to the archive parts. */
function applyZipEntries(files: Readonly<Record<string, string>>, enc: TextEncoder, u32: (n: number) => number[], u16: (n: number) => number[], chunks: Uint8Array<ArrayBufferLike>[], central: Uint8Array<ArrayBufferLike>[], offset: number) {
  for (const [name, text] of Object.entries(files)) {
    const nameBytes = enc.encode(name);
    const data = enc.encode(text);
    const crc = crc32(data);
    const local = Uint8Array.from([
      ...u32(0x04034b50),
      ...u16(20),
      ...u16(0x0800),
      ...u16(0),
      ...u16(0),
      ...u16(0x21),
      ...u32(crc),
      ...u32(data.length),
      ...u32(data.length),
      ...u16(nameBytes.length),
      ...u16(0),
    ]);
    chunks.push(local, nameBytes, data);
    central.push(
      Uint8Array.from([
        ...u32(0x02014b50),
        ...u16(20),
        ...u16(20),
        ...u16(0x0800),
        ...u16(0),
        ...u16(0),
        ...u16(0x21),
        ...u32(crc),
        ...u32(data.length),
        ...u32(data.length),
        ...u16(nameBytes.length),
        ...u16(0),
        ...u16(0),
        ...u16(0),
        ...u16(0),
        ...u32(0),
        ...u32(offset),
      ]),
      nameBytes
    );
    offset += local.length + nameBytes.length + data.length;
  }
  return offset;
}


/** The files of a runnable project for the state (npm install, npm start). */
export function treePlaygroundProject(
  state: TreePlaygroundState,
): Record<string, string> {
  const options = JSON.stringify(state.options, null, 2);
  return {
    'package.json': JSON.stringify(
      {
        name: 'war-tree-grid-playground',
        private: true,
        type: 'module',
        scripts: { start: 'vite', build: 'vite build' },
        dependencies: { '@warlockcode/warui': 'latest' },
        devDependencies: { vite: 'latest' },
      },
      null,
      2,
    ),
    'index.html':
      '<!doctype html>\n<html><body><div id="app"></div><script type="module" src="./main.js"></script></body></html>\n',
    'main.js': `import '@warlockcode/warui/components/tree-grid/war-tree-grid';\nconst el = document.createElement('war-tree-grid');\nObject.assign(el, ${options}, { data: ${state.data} });\ndocument.getElementById('app').append(el);\n`,
    'README.md': `Framework: ${state.framework}\n\nRun \`npm install\` then \`npm start\`.\n`,
  };
}


export function treePlaygroundExportZip(
  state: TreePlaygroundState,
): Uint8Array {
  return treeZip(treePlaygroundProject(state));
}
