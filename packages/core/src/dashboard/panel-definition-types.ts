import type { SizeConstraints } from './layout-normalize.js';

export interface DashboardPanelDefinition extends SizeConstraints {
  id: string;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  type?: string;
  title?: string;
  icon?: string;
  subtitle?: string;
  chrome?: DashboardChrome;
  content?: string;
  contentRef?: string;
  actions?: readonly DashboardHeaderAction[];
  meta?: Readonly<Record<string, unknown>>;
  aria?: Readonly<Record<string, string>>;
  children?: readonly DashboardPanelDefinition[];
}


export type DashboardChrome =
  'card' | 'flat' | 'outlined' | 'borderless' | 'headerless';


export interface DashboardHeaderAction {
  id: string;
  label: string;
  disabled?: boolean;
  overflow?: boolean;
}


/** F01: converts markup attributes (strings) into a definition. */
export function dashboardParsePanelAttrs(
  attrs: Readonly<Record<string, string | null | undefined>>,
): DashboardPanelDefinition {
  const n = (v: string | null | undefined): number | undefined => {
    if (v === null || v === undefined || v.trim() === '') return undefined;
    const x = Number(v);
    return Number.isFinite(x) ? x : undefined;
  };
  const def: DashboardPanelDefinition = {
    id: attrs['panel-id'] ?? attrs['id'] ?? '',
  };
  const map: [keyof DashboardPanelDefinition, string][] = [
    ['x', 'col'],
    ['y', 'row'],
    ['w', 'width'],
    ['h', 'height'],
    ['minW', 'min-width'],
    ['maxW', 'max-width'],
    ['minH', 'min-height'],
    ['maxH', 'max-height'],
  ];
  for (const [key, attr] of map) {
    const v = n(attrs[attr]);
    if (v !== undefined)
      (def as unknown as Record<string, unknown>)[key] =
        key === 'x' || key === 'y' ? v - 1 : v;
  }
  if (attrs['type']) def.type = attrs['type'];
  return def;
}


export interface DashboardDefinitionIssue {
  id: string;
  code:
    | 'missing-id'
    | 'duplicate-id'
    | 'invalid-size'
    | 'out-of-range'
    | 'constrained'
    | 'auto-placed'
    | 'unknown-type';
  message: string;
}


export interface DashboardNormalizedPanel extends SizeConstraints {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  def: DashboardPanelDefinition;
}


export interface DashboardNormalizeOptions {
  columns: number;
  duplicates?: 'rename' | 'reject' | 'first-wins';
  knownTypes?: readonly string[];
}
