// Loads the browser files as a page would and asks which elements exist. Searching the text is not
// enough: 26 chat elements were named in the bundle while nothing defined them.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const MARK = 'undefined-elements:';

/** Copies the browser globals of a simulated page into Node. */
async function setupPage() {
  const { Window } = await import('happy-dom');
  const page = new Window({ url: 'http://localhost/' });
  for (const name of Object.getOwnPropertyNames(page))
    if (!(name in globalThis)) globalThis[name] = page[name];
  for (const name of ['Event', 'CustomEvent', 'EventTarget', 'navigator'])
    Object.defineProperty(globalThis, name, {
      value: page[name],
      configurable: true,
      writable: true,
    });
  globalThis.window = page;
  return page;
}

/** Returns the tags that no file of the folder defines once `warui.mjs` is loaded. */
export function findUndefinedElements(dir, tags) {
  const entry = path.join(dir, 'warui.mjs');
  if (!tags.length || !existsSync(entry)) return tags;
  const output = execFileSync(
    process.execPath,
    [fileURLToPath(import.meta.url), entry, tags.join(',')],
    { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
  );
  const line = output.split('\n').find((text) => text.startsWith(MARK));
  if (!line) throw new Error('The browser files loaded but gave no answer');
  return line.slice(MARK.length).split(',').filter(Boolean);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , entry, tags] = process.argv;
  const page = await setupPage();
  await import(pathToFileURL(path.resolve(entry)).href);
  const missing = tags
    .split(',')
    .filter((tag) => !page.customElements.get(tag));
  process.stdout.write(`\n${MARK}${missing.join(',')}\n`, () =>
    process.exit(0),
  );
}
