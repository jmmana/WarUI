export interface GridFigmaVariable {
  readonly name: string;
  readonly value: string;
}

export interface GridFigmaImportResult {
  readonly tokens: Record<string, string>;
  readonly unknown: string[];
}

/** Converts Figma variable names like "color/accent" to --war-color-accent tokens; unknown tokens are reported. */
export function gridConvertFigmaTokens(
  variables: readonly GridFigmaVariable[],
  known: readonly string[],
): GridFigmaImportResult {
  const tokens: Record<string, string> = {};
  const unknown: string[] = [];
  for (const v of variables) {
    const token =
      '--war-' +
      v.name
        .trim()
        .toLowerCase()
        .replace(/[\s/.]+/g, '-');
    if (known.includes(token)) tokens[token] = v.value;
    else unknown.push(token);
  }
  return { tokens, unknown };
}

/** Every known token must have a Figma variable; returns the missing ones. */
export function gridMissingFigmaVariables(
  variables: readonly GridFigmaVariable[],
  known: readonly string[],
): string[] {
  const have = new Set(
    variables.map(
      (v) =>
        '--war-' +
        v.name
          .trim()
          .toLowerCase()
          .replace(/[\s/.]+/g, '-'),
    ),
  );
  return known.filter((k) => !have.has(k));
}
