export interface WarGridToolDef {
  readonly name: string;
  readonly scope: string;
  readonly required: readonly string[];
  readonly run: (args: Record<string, unknown>) => unknown;
}

/** Creates a tool registry limited to granted scopes with required-argument validation. */
export function createGridTools(
  defs: readonly WarGridToolDef[],
  options: { scopes: readonly string[] },
) {
  const allowed = defs.filter((d) => options.scopes.includes(d.scope));
  return {
    listTools: () => allowed.map((d) => d.name),
    callTool(name: string, args: Record<string, unknown> = {}) {
      const tool = allowed.find((d) => d.name === name);
      if (!tool)
        return { ok: false as const, error: 'unknown or forbidden tool' };
      const missing = tool.required.filter((k) => !(k in args));
      if (missing.length)
        return { ok: false as const, error: `missing: ${missing.join(', ')}` };
      return { ok: true as const, value: tool.run(args) };
    },
  };
}
