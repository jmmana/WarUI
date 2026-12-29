/** The rules of the code viewer that need no page. */

/** Where the framework of the reader is kept. */
export const FRAMEWORK_KEY = 'warui-docs-framework';

/** The framework to show: the query wins over the stored one, then the first. */
export function pickFramework(
  query: string | null,
  stored: string | null,
  offered: readonly string[],
): string | undefined {
  return (
    [query, stored].find(
      (name): name is string => name !== null && offered.includes(name),
    ) ?? offered[0]
  );
}

/** Every file of a framework as one text, each under its name. */
export function joinFiles(
  files: readonly { name: string; code: string }[],
): string {
  return files
    .map(({ name, code }) => `// file: ${name}\n${code.replace(/\n?$/, '\n')}`)
    .join('\n');
}
