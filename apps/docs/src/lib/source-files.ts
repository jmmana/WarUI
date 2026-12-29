/** Example contract v2 (DOCS-A04-F01): each framework is one string or a list of named files. */

export type CodeLang =
  | 'ts'
  | 'tsx'
  | 'js'
  | 'html'
  | 'css'
  | 'vue'
  | 'razor'
  | 'cs'
  | 'json'
  | 'bash';

export interface SourceFile {
  name: string;
  lang: CodeLang;
  code: string;
}

export type SourceFramework = 'html' | 'react' | 'angular' | 'vue' | 'blazor';

export interface SourceInput {
  sources: Readonly<Record<SourceFramework, string | readonly SourceFile[]>>;
  sharedSources?: readonly SourceFile[];
  /** The earlier form of several files, without a language. */
  files?: Partial<
    Record<SourceFramework, readonly { name: string; code: string }[]>
  >;
}

const FRAMEWORKS: SourceFramework[] = [
  'html',
  'react',
  'angular',
  'vue',
  'blazor',
];

const LANGS = new Set<string>([
  'ts',
  'tsx',
  'js',
  'html',
  'css',
  'vue',
  'razor',
  'cs',
  'json',
  'bash',
]);

const DEFAULT_NAMES: Record<SourceFramework, string> = {
  html: 'main.js',
  react: 'App.tsx',
  angular: 'app.component.ts',
  vue: 'App.vue',
  blazor: 'Example.razor',
};

/** Past this many lines a file is worth splitting; the build says so. */
const LONGEST = 400;

/** The language a file name asks for. */
export function readLang(name: string): CodeLang {
  const ext = name.slice(name.lastIndexOf('.') + 1);
  return LANGS.has(ext) ? (ext as CodeLang) : 'ts';
}

/** The one file a plain string stands for: markup is a page, not a script. */
function createFile(framework: SourceFramework, code: string): SourceFile {
  const name =
    framework === 'html' && code.trimStart().startsWith('<')
      ? 'index.html'
      : DEFAULT_NAMES[framework];
  return { name, lang: readLang(name), code };
}

/** What is wrong with a file of a list, if anything. */
function findProblem(
  file: SourceFile,
  seen: ReadonlySet<string>,
): string | undefined {
  const parts = file.name.split('/');
  if (!file.name || parts.some((part) => part === '..' || part === ''))
    return `invalid file name "${file.name}"`;
  if (/^file\d*(\.\w+)?$/i.test(parts.at(-1)!))
    return `file name "${file.name}" says nothing about the file`;
  if (seen.has(file.name)) return `duplicated file name "${file.name}"`;
  if (!LANGS.has(file.lang)) return `unknown lang "${file.lang}"`;
  return undefined;
}

/** The files of one framework, the shared ones last; none for an empty string. */
function listFiles(
  example: SourceInput,
  framework: SourceFramework,
): SourceFile[] {
  const source = example.sources[framework];
  const earlier = example.files?.[framework]?.map((file) => ({
    ...file,
    lang: readLang(file.name),
  }));
  if (earlier) return [...earlier, ...(example.sharedSources ?? [])];
  if (typeof source !== 'string')
    return [...source, ...(example.sharedSources ?? [])];
  if (!source) return [];
  return [createFile(framework, source), ...(example.sharedSources ?? [])];
}

/**
 * The files of every framework, checked. Throws with the name of the module, so
 * the build stops on a bad list.
 */
export function normalizeSources(
  example: SourceInput,
  module = 'example',
): Record<SourceFramework, SourceFile[]> {
  const result = {} as Record<SourceFramework, SourceFile[]>;
  for (const framework of FRAMEWORKS) {
    const files = listFiles(example, framework);
    const seen = new Set<string>();
    for (const file of files) {
      const problem = findProblem(file, seen);
      if (problem) throw new Error(`${module} (${framework}): ${problem}`);
      seen.add(file.name);
      if (file.code.split('\n').length > LONGEST)
        console.warn(`${module} (${framework}): ${file.name} is very long`);
    }
    result[framework] = files;
  }
  return result;
}

/** The script of a source, for places that show one text: the string, or its first script file. */
export function readScript(source: string | readonly SourceFile[]): string {
  if (typeof source === 'string') return source;
  const script = source.find((file) => /\.[jt]sx?$/.test(file.name));
  return (script ?? source[0])?.code ?? '';
}
