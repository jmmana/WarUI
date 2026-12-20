// ------------------------------------------------------------ serialization

export interface WarDataListGroupingState {
  version: 1;
  groupBy?: string[];
  collapsed: string[];
  expanded: (string | number)[];
  groupOrder?: 'asc' | 'desc' | 'none';
}


export function serializeGrouping(
  state: Omit<WarDataListGroupingState, 'version'>,
): string {
  return JSON.stringify({ version: 1, ...state });
}


export function deserializeGrouping(
  text: string | null | undefined,
  warn?: (message: string) => void,
): WarDataListGroupingState | undefined {
  if (!text) return undefined;
  try {
    const parsed = JSON.parse(text) as Partial<WarDataListGroupingState>;
    if (!parsed || parsed.version !== 1) {
      warn?.('Unsupported grouping state version');
      return undefined;
    }
    return {
      version: 1,
      groupBy: Array.isArray(parsed.groupBy)
        ? parsed.groupBy.filter((v) => typeof v === 'string')
        : undefined,
      collapsed: Array.isArray(parsed.collapsed)
        ? parsed.collapsed.filter((v) => typeof v === 'string')
        : [],
      expanded: Array.isArray(parsed.expanded)
        ? parsed.expanded.filter(
            (v) => typeof v === 'string' || typeof v === 'number',
          )
        : [],
      groupOrder: parsed.groupOrder,
    };
  } catch {
    warn?.('Could not parse grouping state');
    return undefined;
  }
}
