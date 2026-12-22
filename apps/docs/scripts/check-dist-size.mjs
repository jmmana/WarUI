// Cloudflare Pages rejects a deployment that has any file over 25 MiB, so the build fails on one.
import { readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const MAX_BYTES = 25 * 1024 * 1024;

export function oversized(dir, max = MAX_BYTES) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return oversized(path, max);
    const { size } = statSync(path);
    return size > max ? [{ path, size }] : [];
  });
}

/** Prints every offending file; true when there is none. */
export function report(files) {
  for (const { path, size } of files)
    console.error(
      `check-dist-size: ${path} is ${(size / 1024 / 1024).toFixed(1)} MiB, over the 25 MiB limit`,
    );
  return files.length === 0;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  const dist = fileURLToPath(new URL('../dist/', import.meta.url));
  if (!report(oversized(dist))) process.exit(1);
  console.log('check-dist-size: every file is under 25 MiB');
}
