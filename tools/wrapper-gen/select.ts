import { readdirSync } from 'node:fs';
import type { ElementModel } from './model.ts';

/**
 * Tags whose wrappers are committed. Each component PR adds an empty file named
 * after its tag in `tools/wrapper-gen/tags/` (one file per tag, so PRs never
 * touch the same line).
 */
export const defaultTags: readonly string[] = readdirSync(
  new URL('./tags/', import.meta.url),
)
  .filter((name) => name.startsWith('war-'))
  .sort();

/** Reads `--only a,b` or `--only=a,b` (repeatable); returns undefined when absent. */
export function parseOnly(argv: readonly string[]): string[] | undefined {
  const tags: string[] = [];
  let seen = false;
  for (let index = 0; index < argv.length; index++) {
    const arg = argv[index] ?? '';
    let value: string | undefined;
    if (arg === '--only') value = argv[++index] ?? '';
    else if (arg.startsWith('--only=')) value = arg.slice('--only='.length);
    if (value === undefined) continue;
    seen = true;
    tags.push(
      ...value
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
    );
  }
  return seen ? tags : undefined;
}

/** Keeps only the requested tags; throws when a requested tag does not exist. */
export function selectElements(
  elements: readonly ElementModel[],
  tags: readonly string[],
): ElementModel[] {
  const known = new Set(elements.map((element) => element.tag));
  const missing = tags.filter((tag) => !known.has(tag));
  if (missing.length > 0)
    throw new Error(
      `Unknown tag(s) in the Custom Elements Manifest: ${missing.join(', ')}`,
    );
  return elements.filter((element) => tags.includes(element.tag));
}
