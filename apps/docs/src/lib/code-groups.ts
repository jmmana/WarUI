import { frameworks, type Example, type Framework } from './examples.js';
import { normalizeSources, type SourceFile } from './source-files.js';

export interface CodeGroup {
  /** Frameworks that share exactly these files. */
  keys: Framework[];
  label: string;
  files: SourceFile[];
}

/** Groups frameworks whose files are identical, so framework-agnostic code is shown once (A04-F02). */
export function codeGroups(
  example: Pick<Example, 'sources' | 'files' | 'sharedSources' | 'sourcesFor'>,
  module?: string,
): CodeGroup[] {
  const all = normalizeSources(example, module);
  const groups = new Map<string, CodeGroup>();
  for (const key of Object.keys(frameworks) as Framework[]) {
    const files = all[key];
    if (!files.length) continue;
    // Sources that follow the controls can differ later: each keeps its block.
    const signature = example.sourcesFor
      ? key
      : JSON.stringify(files.map((file) => file.code));
    const group = groups.get(signature);
    if (group) group.keys.push(key);
    else groups.set(signature, { keys: [key], label: '', files });
  }
  return [...groups.values()].map((group) => ({
    ...group,
    label: group.keys.map((key) => frameworks[key]).join(' · '),
  }));
}

/** The note of code that several frameworks share. */
export function describeShared(keys: readonly Framework[]): string {
  const names = keys.map((key) => frameworks[key]);
  return `Framework-agnostic: the same code runs in ${names.slice(0, -1).join(', ')} and ${names.at(-1)}.`;
}
