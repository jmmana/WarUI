import type { TreeColumnDef, TreeColumnType, TreePinSide } from './tree-columns-types.js';
import type { TreeColumnsHost, TreeColumnState, TreeLeaf } from './tree-columns-state-types.js';
import { BUILT_IN, registry } from './tree-columns-registry.js';

/** Column definitions, groups, visibility and the ordered leaves. */
export abstract class TreeColumnsBase {
  abstract pinOf(id: string): TreePinSide | null;
  abstract stateChanged(): void;
  defs: readonly TreeColumnDef[] = [];

  defaultColumnWidth = 120;

  locale = 'en';

  timeZone?: string;

  calendar?: string;

  warn?: (message: string) => void;

  sizes = new Map<string, number>();

  hiddenUser = new Set<string>();

  autoHidden = new Set<string>();

  pins = new Map<string, TreePinSide | null>();

  collapsed = new Set<string>();

  order: string[] = [];

  maxPinnedWidth = Infinity;

  responsive = false;

  stateVersion = 1;

  onStateMigrate:
    ((state: unknown, from: number) => TreeColumnState) | undefined;

  columnTypes: Record<string, TreeColumnType> = {};

  protected stateTimer: ReturnType<typeof setTimeout> | undefined;

  protected byId = new Map<string, TreeColumnDef>();

  protected parents = new Map<string, TreeColumnDef | undefined>();

  protected warned = new Set<string>();


  constructor(protected readonly host: TreeColumnsHost) {}


  idOf(def: TreeColumnDef, index = 0): string {
    return def.id ?? def.field ?? `col${index}`;
  }


  /** Reads the definitions and keeps user changes for ids that remain. */
  setDefs(defs: readonly TreeColumnDef[]): void {
    this.defs = defs;
    this.byId.clear();
    this.parents.clear();
    const known: string[] = [];
    const walk = (list: readonly TreeColumnDef[], parent?: TreeColumnDef) =>
      list.forEach((def, i) => {
        const id = this.idOf(def, i);
        this.byId.set(id, def);
        this.parents.set(id, parent);
        known.push(id);
        if (def.children) walk(def.children, def);
        if (def.collapsed !== undefined && !this.collapsedInit.has(id)) {
          this.collapsedInit.add(id);
          if (def.collapsed) this.collapsed.add(id);
        }
        if (def.children && def.collapsible) this.validateGroup(def, id);
      });
    walk(defs);
    this.order = known;
    this.host.changed();
  }

  protected collapsedInit = new Set<string>();


  protected validateGroup(def: TreeColumnDef, id: string): void {
    const kids = def.children ?? [];
    const open = kids.some((c) => (c.showWhen ?? 'always') !== 'closed');
    const closed = kids.some((c) => (c.showWhen ?? 'always') !== 'open');
    if (!open || !closed)
      this.host.warn(
        `column group "${id}" must keep at least one child visible in each state.`,
      );
  }


  get(id: string): TreeColumnDef | undefined {
    return this.byId.get(id);
  }


  /** The definition with its type defaults merged in; column values win. */
  resolved(def: TreeColumnDef): TreeColumnDef {
    const chain: TreeColumnType[] = [];
    let name = def.type ?? 'text';
    const seen = new Set<string>();
    while (name && !seen.has(name)) {
      seen.add(name);
      const t = this.columnTypes[name] ?? registry.get(name);
      if (!t) {
        if (!this.warned.has(name)) {
          this.warned.add(name);
          this.host.warn(`unknown column type "${name}"; using text.`);
        }
        break;
      }
      chain.unshift(t);
      name = t.extends ?? '';
    }
    const root = [...seen].reverse().find((n) => n in BUILT_IN) ?? 'text';
    return {
      ...Object.assign(
        {},
        ...chain.map((t) => {
          const rest: Record<string, unknown> = { ...t };
          delete rest['extends'];
          return rest;
        }),
        def,
      ),
      baseType: root,
    } as TreeColumnDef;
  }


  // ----------------------------------------------------------------- leaves

  protected isHidden(id: string): boolean {
    const def = this.byId.get(id)!;
    if (this.hiddenUser.has(id) || this.autoHidden.has(id)) return true;
    if (def.hidden && !this.shown.has(id)) return true;
    const parent = this.parents.get(id);
    if (parent?.collapsible) {
      const closed = this.collapsed.has(this.idOf(parent));
      const when = def.showWhen ?? 'always';
      if ((closed && when === 'open') || (!closed && when === 'closed'))
        return true;
    }
    return false;
  }

  /** Ids the user showed although the definition hides them. */
  shown = new Set<string>();


  hiddenByGroup(id: string): boolean {
    const def = this.byId.get(id);
    const parent = this.parents.get(id);
    if (!def || !parent?.collapsible) return false;
    const closed = this.collapsed.has(this.idOf(parent));
    const when = def.showWhen ?? 'always';
    return (closed && when === 'open') || (!closed && when === 'closed');
  }


  /** Visible leaf columns in display order: left pins, the middle, right pins. */
  leaves(includeHidden = false): TreeLeaf[] {
    const out: TreeLeaf[] = [];
    const walk = (list: readonly TreeColumnDef[], path: string[]) =>
      list.forEach((def, i) => {
        const id = this.idOf(def, i);
        if (def.children) walk(def.children, [...path, id]);
        else if (includeHidden || !this.isHidden(id))
          out.push({ id, def, path, field: def.field ?? id });
      });
    walk(this.ordered(this.defs), []);
    const side = (l: TreeLeaf) => this.pinOf(l.id);
    return [
      ...out.filter((l) => side(l) === 'left'),
      ...out.filter((l) => !side(l)),
      ...out.filter((l) => side(l) === 'right'),
    ];
  }


  /** Orders each sibling list by `order`. */
  protected ordered(list: readonly TreeColumnDef[]): TreeColumnDef[] {
    const at = (def: TreeColumnDef, i: number) => {
      const k = this.order.indexOf(this.idOf(def, i));
      return k < 0 ? 1e6 + i : k;
    };
    const copy = list.map((def, i) => ({ def, i }));
    copy.sort((a, b) => at(a.def, a.i) - at(b.def, b.i));
    return copy.map(({ def }) =>
      def.children ? { ...def, children: this.ordered(def.children) } : def,
    );
  }


  protected leavesUnder(def: TreeColumnDef): string[] {
    const out: string[] = [];
    const walk = (list: readonly TreeColumnDef[]) =>
      list.forEach((d, i) =>
        d.children ? walk(d.children) : out.push(this.idOf(d, i)),
      );
    walk(def.children ?? []);
    return out;
  }
}
