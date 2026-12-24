/**
 * The built site groups the examples in shared chunks. A chunk that imports another one back runs
 * before that one has set its values, and the page of an example fails. This imports every chunk of
 * such a loop first, each in a fresh page. It needs the built docs.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';

const ASSETS = resolve('apps/docs/dist/_astro');
const SITE = 'http://127.0.0.1:4321';
// A static import or re-export of a sibling chunk, not `import(...)`.
const STATIC_IMPORT =
  /(?:^|[;}\n])\s*(?:import|export)(?![\w$(.])[^'"`;()]*?(?:from\s*)?["'`]\.\/([^"'`]+\.js)["'`]/g;

function readImports(): Map<string, string[]> {
  const files = readdirSync(ASSETS).filter((name) => name.endsWith('.js'));
  return new Map(
    files.map((file) => {
      const code = readFileSync(resolve(ASSETS, file), 'utf8');
      return [file, [...code.matchAll(STATIC_IMPORT)].map((one) => one[1]!)];
    }),
  );
}

/** Chunks that reach themselves again through static imports. */
function getLoopingChunks(imports: Map<string, string[]>): string[] {
  return [...imports.keys()].filter((start) => {
    const seen = new Set<string>();
    const queue = [...(imports.get(start) ?? [])];
    while (queue.length) {
      const next = queue.pop()!;
      if (next === start) return true;
      if (seen.has(next)) continue;
      seen.add(next);
      queue.push(...(imports.get(next) ?? []));
    }
    return false;
  });
}

test('every chunk in an import loop loads when it comes first', async ({
  page,
}) => {
  test.setTimeout(180_000);
  const imports = readImports();
  expect(imports.size).toBeGreaterThan(100);
  await page.route(`${SITE}/__blank__`, (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html>' }),
  );
  const failures: string[] = [];
  for (const chunk of getLoopingChunks(imports)) {
    await page.goto(`${SITE}/__blank__`);
    const error = await page.evaluate(
      (url) =>
        import(url).then(
          () => null,
          (failure) => String(failure),
        ),
      `/_astro/${chunk}`,
    );
    if (error) failures.push(`${chunk}: ${error}`);
  }
  expect(failures).toEqual([]);
});
