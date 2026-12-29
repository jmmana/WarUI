import { frameworks, type Example, type Framework } from './examples.js';

export interface CodeFile {
  name: string;
  code: string;
  lang: string;
}
export interface CodeGroup {
  /** Frameworks that share exactly these files. */
  keys: Framework[];
  label: string;
  files: CodeFile[];
}

const defaultName: Record<Framework, string> = {
  html: 'index.html',
  react: 'Example.tsx',
  angular: 'example.component.ts',
  vue: 'Example.vue',
  blazor: 'Example.razor',
};
const langOf = (name: string, code: string): string =>
  name.endsWith('.html') || code.trimStart().startsWith('<')
    ? 'html'
    : name.endsWith('.css')
      ? 'css'
      : 'ts';

/** Groups frameworks whose files are identical, so framework-agnostic code is shown once (A04-F02). */
export function codeGroups(
  example: Pick<Example, 'sources' | 'files'>,
): CodeGroup[] {
  const groups = new Map<string, CodeGroup>();
  for (const key of Object.keys(frameworks) as Framework[]) {
    const raw = example.files?.[key] ?? [
      { name: defaultName[key], code: example.sources[key] },
    ];
    // A framework without any code has no block: the viewer says so instead.
    if (!raw.some((file) => file.code)) continue;
    const files = raw.map((file) => ({
      ...file,
      lang: langOf(file.name, file.code),
    }));
    const signature = JSON.stringify(raw.map((file) => file.code));
    const group = groups.get(signature);
    if (group) {
      group.keys.push(key);
      // A shared source is not framework specific, so file names are neutral too.
    } else groups.set(signature, { keys: [key], label: '', files });
  }
  return [...groups.values()].map((group) => ({
    ...group,
    label: group.keys.map((key) => frameworks[key]).join(' · '),
  }));
}
