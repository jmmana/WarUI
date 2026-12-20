import { PivotLayoutModel, type WarPivotGridArea, type WarPivotGridLayoutSource, type LayoutHost, type WarPivotGridLayoutState } from './pivot-layout.js';
import type { ControllerHost } from './pivot-layout-controller-host.js';

/** Holds the state fields, the constructor and the layout model wiring of the field list controller. */
export abstract class PivotLayoutStateBase {
  readonly model: PivotLayoutModel;

  captions = new Map<string, string>();

  search = '';

  folderState = new Map<string, boolean>();

  protected savedFolders: Map<string, boolean> | undefined;

  dragging: { id: string; touch?: boolean } | undefined;

  grab: { id: string; area: WarPivotGridArea; index: number } | undefined;

  menu: { id: string } | undefined;

  message = '';

  announcement = '';

  popup:
    | {
        field: string;
        type: 'include' | 'exclude';
        selected: Set<string>;
        query: string;
        scroll: number;
        error?: string;
        mode?: 'members' | 'label' | 'value' | 'topN' | 'date';
        operator?: string;
        direction?: 'top' | 'bottom';
        count?: string;
        ties?: 'strict' | 'includeTies';
        dateFrom?: string;
        dateTo?: string;
        value?: string;
        valueTo?: string;
        timer?: ReturnType<typeof setTimeout>;
        searchText?: string;
      }
    | undefined;

  dialog: { id: string; summaryType: string; caption: string } | undefined;

  editing: string | undefined;

  confirming = false;

  restoring = false;

  visible = false;

  panelWidth: number | undefined;

  treeScroll = 0;

  lazy = new Map<
    string,
    { name: string; caption: string; displayFolder?: string }[]
  >();

  protected searchTimer: ReturnType<typeof setTimeout> | undefined;

  protected announceTimer: ReturnType<typeof setTimeout> | undefined;

  protected saveTimer: ReturnType<typeof setTimeout> | undefined;

  protected touchTimer: ReturnType<typeof setTimeout> | undefined;

  protected lastSource: WarPivotGridLayoutSource = 'api';

  searchQuery = '';


  constructor(protected readonly host: ControllerHost) {
    const h = host;
    const layoutHost: LayoutHost = {
      fieldRule: (field) => {
        const d = h.fieldDefMap.get(field);
        return {
          exists: !!d,
          ...(d?.allowedAreas ? { allowedAreas: d.allowedAreas } : {}),
          ...(d?.allowRemove === undefined
            ? {}
            : { allowRemove: d.allowRemove }),
        };
      },
      updateMode: () => h.fieldList?.updateMode ?? 'immediate',
      areaLimits: () => h.fieldList?.areaLimits ?? {},
      allowDuplicateValueFields: () =>
        h.fieldList?.allowDuplicateValueFields ?? true,
      historyLimit: () =>
        h.layoutHistory?.enabled === false ? 0 : (h.layoutHistory?.limit ?? 50),
      fire: (name, detail, cancelable) => this.fireLayoutEvent(name, detail, cancelable),
      validateDrop: (info) => this.validateFieldDrop(info),
      applied: (layout, source) => {
        this.lastSource = source;
        h.pushLayout(layout);
        this.afterApplied(layout, source);
        h.requestUpdate();
      },
      warn: (m) => h.warn(m),
    };
    this.model = new PivotLayoutModel(layoutHost);
  }


  /** Runs after a layout is applied (persistence and announcements). */
  protected abstract afterApplied(layout: WarPivotGridLayoutState, source: WarPivotGridLayoutSource): void;

  protected fireLayoutEvent(...args: Parameters<LayoutHost['fire']>): ReturnType<LayoutHost['fire']> {
    const [name, detail, cancelable] = args;
      const holds: Promise<unknown>[] = [];
      const event = new CustomEvent(`war-${name}`, {
        detail,
        bubbles: true,
        composed: true,
        cancelable: cancelable ?? false,
      }) as CustomEvent & { holds?: Promise<unknown>[] };
      Object.assign(event, detail, {
        holds,
        waitUntil: (p: Promise<unknown>) => holds.push(p),
      });
      this.host.dispatchEvent(event);
      return event;
  }


  protected validateFieldDrop(info: Parameters<LayoutHost['validateDrop']>[0]): string | undefined {
      const event = new CustomEvent('war-field-drop-validating', {
        detail: { ...info, message: '' },
        bubbles: true,
        composed: true,
        cancelable: true,
      });
      this.host.dispatchEvent(event);
      if (!event.defaultPrevented) return undefined;
      const message = (event.detail as { message?: string }).message;
      this.message = message || `Cannot place ${info.field} in ${info.area}`;
      return this.message;
  }
}
