/**
 * Which features are in the version published on npm: the example files at its
 * release tag. One public request and, if the tag is not local, one tag fetch,
 * both with short time limits. A failure never stops the build: the answer is
 * then "not checked". `WARUI_DOCS_PUBLISHED=off` skips the network.
 */
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

export interface Published {
  version: string;
  featureIds: ReadonlySet<string>;
}

export interface LookupTools {
  env: Record<string, string | undefined>;
  getLatestVersion(): Promise<string>;
  runGit(args: readonly string[]): Promise<string>;
}

const REGISTRY = 'https://registry.npmjs.org/@warlockcode/warui/latest';

const tools: LookupTools = {
  env: process.env,
  async getLatestVersion() {
    const response = await fetch(REGISTRY, {
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`${response.status} ${REGISTRY}`);
    return ((await response.json()) as { version: string }).version;
  },
  async runGit(args) {
    const { stdout } = await promisify(execFile)('git', [...args], {
      timeout: 15_000,
      maxBuffer: 64 * 1024 * 1024,
    });
    return stdout;
  },
};

async function getTagFiles(tag: string, git: LookupTools['runGit']) {
  const root = (await git(['rev-parse', '--show-toplevel'])).trim();
  const ref = `refs/tags/${tag}`;
  const list = () =>
    git([
      '-C',
      root,
      'ls-tree',
      '-r',
      '--name-only',
      ref,
      'apps/docs/src/examples',
    ]);
  try {
    return await list();
  } catch {
    // The build checkout is shallow and holds no tags.
    await git([
      '-C',
      root,
      'fetch',
      '--no-tags',
      '--depth=1',
      'origin',
      `+${ref}:${ref}`,
    ]);
    return await list();
  }
}

/** Looks the published version up; null when it is off or cannot be known. */
export async function loadPublished(
  lookup: LookupTools = tools,
): Promise<Published | null> {
  if (lookup.env['WARUI_DOCS_PUBLISHED'] === 'off') return null;
  try {
    const version = await lookup.getLatestVersion();
    if (!/^\d+\.\d+\.\d+([-.\w]*)$/.test(version)) return null;
    const files = await getTagFiles(`ui-v${version}`, lookup.runGit);
    const featureIds = new Set(
      [...files.matchAll(/\/([A-Z][A-Z0-9]*-[A-Za-z0-9-]+)\.ts$/gm)].map(
        (match) => match[1]!,
      ),
    );
    return featureIds.size ? { version, featureIds } : null;
  } catch (error) {
    console.warn(`llms: published version not checked: ${String(error)}`);
    return null;
  }
}

let cached: Promise<Published | null> | undefined;

/** One lookup for the whole build. */
export const getPublished = (): Promise<Published | null> =>
  (cached ??= loadPublished());
