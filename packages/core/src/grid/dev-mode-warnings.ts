export type WarGridWarnLevel = 'off' | 'warn' | 'error';
export interface WarGridDevWarning {
  readonly code: string;
  readonly message: string;
}

/** Dev-mode warning channel with levels, suppression and de-duplication. */
export function createGridDevWarnings(
  options: {
    level?: WarGridWarnLevel;
    suppress?: readonly string[];
    onWarning?: (w: WarGridDevWarning) => void;
  } = {},
) {
  const seen = new Set<string>();
  const emitted: WarGridDevWarning[] = [];
  return {
    emitted,
    warn(code: string, message: string): boolean {
      const level = options.level ?? 'warn';
      if (
        level === 'off' ||
        options.suppress?.includes(code) ||
        seen.has(code + message)
      )
        return false;
      seen.add(code + message);
      const w = { code, message };
      emitted.push(w);
      options.onWarning?.(w);
      if (level === 'error') throw new Error(`${code}: ${message}`);
      return true;
    },
  };
}
