// Fails the build when a link inside the site, in llms.txt, llms-full.txt or a Markdown page,
// points to no built file. Links to other sites are not requested.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const getFiles = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? getFiles(join(dir, entry.name)) : [join(dir, entry.name)]);

/** Addresses of the Markdown links of a file, code blocks left out. */
export function getLinks(text) {
  const prose = text.replace(/^(`{3,})[\s\S]*?^\1$/gm, '').replace(/`[^`\n]*`/g, '');
  return [...prose.matchAll(/\]\(([^()\s]+)\)/g)].map((match) => match[1]);
}

const isFile = (path) => existsSync(path) && statSync(path).isFile();

/** Returns "page -> link" for every link into the site that has no file. */
export function getBrokenLinks(dist, origin, base = '/') {
  const root = base.replace(/\/?$/, '/');
  const pages = getFiles(dist).filter((file) => /(\.md|llms(-full)?\.txt)$/.test(file));
  const known = new Map();
  const isBuilt = (path) => {
    if (!known.has(path)) {
      const file = join(dist, decodeURIComponent(path));
      known.set(path, isFile(file) || isFile(join(file, 'index.html')));
    }
    return known.get(path);
  };
  const broken = [];
  let checked = 0;
  for (const page of pages) {
    const name = relative(dist, page);
    for (const link of getLinks(readFileSync(page, 'utf8'))) {
      const url = new URL(link, new URL(root + name, origin));
      if (url.origin !== new URL(origin).origin) continue;
      checked += 1;
      if (!url.pathname.startsWith(root) || !isBuilt(url.pathname.slice(root.length)))
        broken.push(`${name} -> ${link}`);
    }
  }
  return { broken, checked, pages: pages.length };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const dist = fileURLToPath(new URL('../dist/', import.meta.url));
  const started = Date.now();
  const origin = process.env.DOCS_SITE ?? 'https://warui.warlockcode.com';
  const { broken, checked, pages } = getBrokenLinks(dist, origin, process.env.DOCS_BASE ?? '/');
  for (const line of broken.slice(0, 50)) console.error(`check-llms-links: broken link ${line}`);
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  console.log(`check-llms-links: ${checked} links in ${pages} files, ${broken.length} broken, ${seconds} s`);
  if (broken.length || !existsSync(join(dist, 'llms.txt'))) process.exit(1);
}
