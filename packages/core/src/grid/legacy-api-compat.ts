/** Previous-major compatibility layer: translates legacy option names and reports compat warnings. */
export function createLegacyGridOptions(
  legacy: Record<string, unknown>,
  renames: Readonly<Record<string, string>>,
  onWarning?: (w: string) => void,
) {
  const options: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(legacy)) {
    const next = renames[k];
    if (next) onWarning?.(`${k} is a legacy option, use ${next}`);
    options[next ?? k] = v;
  }
  return options;
}
