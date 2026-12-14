export interface GridCSharpOption {
  readonly name: string;
  readonly type: 'string' | 'number' | 'boolean';
  readonly nullable?: boolean;
}

const csType = { string: 'string', number: 'double', boolean: 'bool' } as const;
const pascal = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** Resolves a C# lambda such as `o => o.Customer.Name` to the same path string TypeScript uses. */
export function gridCSharpExpressionPath(lambda: string): string {
  const m = /^\s*(\w+)\s*=>\s*\1\.([\w.]+)\s*$/.exec(lambda);
  if (!m) throw new Error('unsupported expression: ' + lambda);
  return (m[2] ?? '')
    .split('.')
    .map((p) => p.charAt(0).toLowerCase() + p.slice(1))
    .join('.');
}

/** Emits a strongly typed C# options record (nullable-aware) from a TS option list, and reports options with no counterpart. */
export function gridCSharpTypings(
  recordName: string,
  options: readonly GridCSharpOption[],
  excluded: readonly string[] = [],
): { source: string; mapping: [string, string][]; missing: string[] } {
  const kept = options.filter((o) => !excluded.includes(o.name));
  const props = kept.map((o) => {
    const t = csType[o.type] + (o.nullable ? '?' : '');
    return `    public ${t} ${pascal(o.name)} { get; init; }`;
  });
  const source = `#nullable enable\npublic sealed record ${recordName}\n{\n${props.join('\n')}\n}`;
  const mapping: [string, string][] = kept.map((o) => [o.name, pascal(o.name)]);
  const missing = options
    .filter((o) => excluded.includes(o.name))
    .map((o) => o.name);
  return { source, mapping, missing };
}
