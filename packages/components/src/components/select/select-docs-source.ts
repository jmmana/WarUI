/** Documentation tooling: generated source, API tables, diagnostics, migration, permalinks. */

export interface SelectControl {
  name: string;
  type: 'boolean' | 'string' | 'number';
  default: unknown;
}


export const selectConfigAttributes = (
  controls: readonly SelectControl[],
  values: Record<string, unknown>,
) =>
  controls
    .filter((c) => values[c.name] !== undefined && values[c.name] !== c.default)
    .map((c) => [c.name, values[c.name]] as const);


/** Source that always matches the current control state. */
export function selectGenerateSource(
  props: Record<string, unknown>,
  options: readonly string[],
  tag = 'war-select',
): string {
  const attrs = Object.entries(props)
    .map(([k, v]) =>
      v === true
        ? k
        : v === false || v === undefined
          ? ''
          : `${k}="${JSON.stringify(v).replace(/^"|"$/g, '')}"`,
    )
    .filter(Boolean);
  const head = [tag, ...attrs].join(' ');
  const body = options
    .map((o) => `  <war-option value="${o}">${o}</war-option>`)
    .join('\n');
  return `<${head}>\n${body}\n</${tag}>`;
}


export function selectSnippetVariants(source: string, label = 'Example') {
  return {
    snippet: source,
    component: `export function ${label.replace(/\W+/g, '')}() {\n  return (\n${source
      .split('\n')
      .map((l) => `    ${l}`)
      .join('\n')}\n  );\n}`,
    withImports: `import '@warlockcode/warui';\n\n${source}`,
  };
}


export interface SelectApiRow {
  name: string;
  type: string;
  default: string;
  description: string;
  since: string;
  example: string;
}


/** Parses a JSDoc block into an API row; the docs cannot drift from the comment. */
export function selectParseJsdoc(
  name: string,
  type: string,
  comment: string,
): SelectApiRow {
  const tag = (t: string) =>
    new RegExp(`@${t}\\s+(.+)`).exec(comment)?.[1]?.trim() ?? '';
  const description = comment
    .replace(/\s*\*\/|\/\*\*|^\s*\*\s?/gm, '')
    .split('\n')
    .filter((l) => l.trim() && !l.trim().startsWith('@'))
    .join(' ')
    .trim();
  return {
    name,
    type,
    default: tag('default'),
    description,
    since: tag('since'),
    example: tag('example'),
  };
}
