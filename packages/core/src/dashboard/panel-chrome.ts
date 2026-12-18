import type { DashboardPanelDefinition, DashboardHeaderAction, DashboardChrome } from './panel-definition-types.js';

/** F23: registry of panel types. */
export interface DashboardPanelType {
  name: string;
  defaults?: Partial<DashboardPanelDefinition>;
  render(def: DashboardPanelDefinition): string;
}


export function dashboardCreateTypeRegistry() {
  const types = new Map<string, DashboardPanelType>();
  return {
    register(t: DashboardPanelType): void {
      if (types.has(t.name))
        throw new Error(`Panel type "${t.name}" is already registered.`);
      types.set(t.name, t);
    },
    has: (name: string): boolean => types.has(name),
    names: (): string[] => [...types.keys()].sort(),
    /** Applies the type defaults under the explicit values of the definition. */
    resolve(def: DashboardPanelDefinition): DashboardPanelDefinition {
      const t = def.type ? types.get(def.type) : undefined;
      return t ? { ...t.defaults, ...def } : def;
    },
    render(def: DashboardPanelDefinition): string {
      const t = def.type ? types.get(def.type) : undefined;
      return t ? t.render({ ...t.defaults, ...def }) : (def.content ?? '');
    },
  };
}


/** F16: immutable add, remove and update. */
export function dashboardPanelOps(defs: readonly DashboardPanelDefinition[]) {
  return {
    add: (d: DashboardPanelDefinition): DashboardPanelDefinition[] => {
      if (defs.some((x) => x.id === d.id))
        throw new Error(`Panel "${d.id}" already exists.`);
      return [...defs, d];
    },
    remove: (id: string): DashboardPanelDefinition[] =>
      defs.filter((x) => x.id !== id),
    update: (
      id: string,
      patch: Partial<DashboardPanelDefinition>,
    ): DashboardPanelDefinition[] =>
      defs.map((x) => (x.id === id ? { ...x, ...patch, id } : x)),
    find: (id: string): DashboardPanelDefinition | undefined =>
      defs.find((x) => x.id === id),
  };
}


/** F06: header model; an empty header is hidden. */
export function dashboardHeaderModel(def: DashboardPanelDefinition): {
  visible: boolean;
  title: string;
  icon: string;
  subtitle: string;
} {
  const title = def.title ?? '';
  const icon = def.icon ?? '';
  const subtitle = def.subtitle ?? '';
  return {
    visible:
      def.chrome !== 'headerless' &&
      (title !== '' || icon !== '' || subtitle !== ''),
    title,
    icon,
    subtitle,
  };
}


/** F07: splits actions into visible buttons and an overflow menu. */
export function dashboardSplitActions(
  actions: readonly DashboardHeaderAction[],
  maxVisible: number,
): { visible: DashboardHeaderAction[]; overflow: DashboardHeaderAction[] } {
  const forced = actions.filter((a) => a.overflow);
  const normal = actions.filter((a) => !a.overflow);
  return {
    visible: normal.slice(0, Math.max(0, maxVisible)),
    overflow: [...normal.slice(Math.max(0, maxVisible)), ...forced],
  };
}


/** F08: body overflow policy as a class name suffix. */
export type DashboardOverflow = 'scroll' | 'hidden' | 'visible' | 'auto';

export function dashboardBodyOverflow(
  value: string | undefined,
): DashboardOverflow {
  return value === 'hidden' || value === 'visible' || value === 'auto'
    ? value
    : 'scroll';
}


/** F12: chrome variant to part flags. */
export function dashboardChromeParts(chrome: DashboardChrome | undefined): {
  header: boolean;
  border: boolean;
  elevated: boolean;
  background: boolean;
} {
  switch (chrome ?? 'card') {
    case 'flat':
      return { header: true, border: false, elevated: false, background: true };
    case 'outlined':
      return { header: true, border: true, elevated: false, background: true };
    case 'borderless':
      return {
        header: true,
        border: false,
        elevated: false,
        background: false,
      };
    case 'headerless':
      return { header: false, border: true, elevated: true, background: true };
    default:
      return { header: true, border: true, elevated: true, background: true };
  }
}
