import type { TemplateResult } from 'lit';
import type { TreeRow, TreeNode } from './tree-model.js';
import type { TreeLeaf } from './tree-columns.js';
import type { cssomStyle } from '../../base/cssom-style.js';
import type { RowCtx, RowRegion, CellParts } from './tree-grid-types.js';
import type { TreeColumn } from './tree-grid-types.js';
import { TreeModel } from './tree-model.js';
import { TreeExpansion } from './tree-expansion.js';
import { TreeColumnsUi } from './tree-columns-ui.js';
import { TreeQuery } from './tree-query.js';
import { TreeQueryUi } from './tree-query-ui.js';
import { TreeSelection } from './tree-selection.js';
import { TreeEditing } from './tree-editing.js';
import { TreeEditingUiGate } from './tree-editing-ui-gate.js';
import { TreeClipboard } from './tree-clipboard.js';
import type { TreeDnd } from './tree-dnd.js';
import { TreeDndGate } from './tree-dnd-gate.js';
import { TreeRows } from './tree-rows.js';
import { TreeScale } from './tree-scale.js';
import type { TreeServer } from './tree-server.js';
import { TreeServerGate } from './tree-server-gate.js';
import { TreeA11y } from './tree-a11y.js';
import { TreeIntl } from './tree-intl.js';
import { TreeApiState } from './tree-api.js';
import { TreeMenuGate } from './tree-menu-gate.js';
import { TreeCommands } from './tree-commands.js';
import { TreePlugins } from './tree-plugins.js';
import { TreePlatform } from './tree-platform.js';
import { TreeAliases } from './tree-aliases.js';
import type { TreeRenderers } from './features/renderers.js';
import { provideFeature } from '../../base/features.js';
import { TreeMiddleware } from './tree-middleware.js';
import { TreeIo } from './tree-io.js';
import { TreePrint } from './tree-print.js';
import { TreeState } from './tree-state.js';
import { devWarn } from '../../base/dev-warn.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import { TreeGridProps } from './tree-grid-props.js';

/** Controllers of the tree grid, their creation and the event emitter. */
export abstract class TreeGridControllers extends TreeGridProps {
  protected abstract renderNotice(
    row: TreeRow,
    levelVars: ReturnType<typeof cssomStyle>,
    index: number,
  ): TemplateResult;
  protected abstract fillerLabel(node: TreeNode): string;
  abstract getRows(): TreeRow[];
  protected abstract onScroll: (event: Event) => void;
  protected abstract renderChooser(): TemplateResult;
  protected abstract requestRanges(shown: TreeRow[]): void;
  protected abstract renderHeader(
    leaves: readonly TreeLeaf[],
    widths: Map<string, number>,
  ): TemplateResult;
  protected abstract renderSummary(
    where: 'top' | 'bottom',
    leaves: readonly TreeLeaf[],
    widths: Map<string, number>,
  ): unknown;
  protected abstract renderFooter(
    leaves: readonly TreeLeaf[],
    widths: Map<string, number>,
    rows: TreeRow[],
  ): unknown;
  protected abstract renderRow(
    row: TreeRow,
    leaves: readonly TreeLeaf[],
    widths: Map<string, number>,
    index: number,
    region?: RowRegion,
    stickyIndex?: number,
  ): TemplateResult;
  protected abstract renderDataCell(
    rc: RowCtx,
    i: number,
    span: number,
  ): TemplateResult;
  protected abstract renderFullWidthCell(rc: RowCtx): TemplateResult;
  protected abstract cellBase(
    rc: RowCtx,
    c: Pick<CellParts, 'leaf' | 'def' | 'value' | 'ctx' | 'st' | 'agg' | 'mg'>,
  ): unknown;

  /** This element typed as the full grid, for the controllers. */
  protected get gridSelf(): WarTreeGrid {
    return this as unknown as WarTreeGrid;
  }

  readonly model: TreeModel;

  readonly expansion: TreeExpansion;

  readonly colsUi: TreeColumnsUi;

  readonly query: TreeQuery;

  readonly queryUi: TreeQueryUi;

  readonly selection: TreeSelection;

  readonly edit: TreeEditing;

  readonly editUi: TreeEditingUiGate;

  readonly clip: TreeClipboard;

  private dndController!: TreeDndGate | TreeDnd;

  /** Drag and drop: the stand-in until the drag code arrives, then all of it. */
  get dnd(): TreeDnd {
    if (this.dndController instanceof TreeDndGate)
      this.dndController = this.dndController.getController();
    // The stand-in answers every call the grid makes before the code arrives.
    return this.dndController as TreeDnd;
  }

  readonly rowx: TreeRows;

  readonly scale: TreeScale;

  private serverController!: TreeServerGate | TreeServer;

  /** Server rows: the stand-in until the server code arrives, then all of it. */
  get server(): TreeServer {
    if (this.serverController instanceof TreeServerGate)
      this.serverController = this.serverController.getController();
    // The stand-in answers every call the grid makes before the code arrives.
    return this.serverController as TreeServer;
  }

  readonly a11y: TreeA11y;

  readonly intl: TreeIntl;

  readonly apiState: TreeApiState;

  readonly menu: TreeMenuGate;

  readonly commandRegistry: TreeCommands;

  get toolbarUi() {
    return this.feature<typeof import('./features/toolbar.js')>('toolbar')?.get(
      this.gridSelf,
    );
  }

  get statusUi() {
    return this.feature<typeof import('./features/status.js')>('status')?.get(
      this.gridSelf,
    );
  }

  readonly pluginHost: TreePlugins;

  readonly platform: TreePlatform;

  readonly aliases: TreeAliases;

  protected rendererLoad: Promise<void> | undefined;

  get renderers(): TreeRenderers {
    return this.feature<typeof import('./features/renderers.js')>(
      'renderers',
    )?.get(this.gridSelf) as TreeRenderers;
  }

  protected override async getUpdateComplete(): Promise<boolean> {
    let done = await super.getUpdateComplete();
    while (this.rendererLoad) {
      await this.rendererLoad;
      done = await super.getUpdateComplete();
    }
    return done;
  }

  protected ensureRenderers(): void {
    const hasRenderer = (columns: readonly TreeColumn[] | undefined): boolean =>
      !!columns?.some(
        (column) => !!column.cellRenderer || hasRenderer(column.children),
      );
    if (this.renderers || this.rendererLoad || !hasRenderer(this.columns))
      return;
    this.rendererLoad = import('./features/renderers.js')
      .then((module) => {
        provideFeature(
          (this.constructor as typeof WarTreeGrid).features.renderers,
          module,
        );
      })
      .finally(() => {
        this.rendererLoad = undefined;
      });
  }

  readonly middlewareHost: TreeMiddleware;

  readonly io: TreeIo;

  get importer() {
    return this.feature<typeof import('./features/importing.js')>(
      'importing',
    )?.get(this.gridSelf);
  }

  readonly printer: TreePrint;

  readonly viewState: TreeState;

  protected bodyScroll = 0;

  protected colKeep: Set<number> | undefined;

  protected lastData: readonly unknown[] | null | undefined;

  protected lastKey = '';

  protected unsubscribe: (() => void) | undefined;

  protected sourceCancelled = false;

  protected pendingFrame: ReturnType<typeof setTimeout> | undefined;

  protected pendingData: unknown[] | undefined;

  protected focusedKey: string | undefined;

  constructor() {
    super();
    this.model = new TreeModel({
      emit: (name, detail, cancelable) =>
        this.emit(name, detail, { cancelable: !!cancelable }),
      warn: (message) => devWarn('war-tree-grid', message, true),
      changed: () => this.requestUpdate(),
    });
    // The model reads every option live from the element; options the
    // model sets itself stay in the overlay.
    const overlay: Record<string | symbol, unknown> = {};
    this.model.opt = new Proxy(overlay, {
      get: (target, key) =>
        key in target
          ? target[key]
          : (this as unknown as Record<string | symbol, unknown>)[key],
      set: (target, key, value) => {
        target[key] = value;
        return true;
      },
    });
    this.colsUi = new TreeColumnsUi(this.gridSelf);
    this.expansion = new TreeExpansion(this.gridSelf);
    this.query = new TreeQuery(this.gridSelf);
    this.queryUi = new TreeQueryUi(this.gridSelf, this.query);
    this.selection = new TreeSelection(this.gridSelf);
    this.edit = new TreeEditing(this.gridSelf);
    this.editUi = new TreeEditingUiGate(this.gridSelf, this.edit);
    this.clip = new TreeClipboard(this.gridSelf, this.edit, this.editUi);
    this.dndController = new TreeDndGate(this.gridSelf);
    this.rowx = new TreeRows(this.gridSelf);
    this.scale = new TreeScale(this.gridSelf);
    this.serverController = new TreeServerGate(this.gridSelf);
    this.a11y = new TreeA11y(this.gridSelf);
    this.intl = new TreeIntl(this.gridSelf);
    this.apiState = new TreeApiState(this.gridSelf);
    this.commandRegistry = new TreeCommands(this.gridSelf);
    this.menu = new TreeMenuGate(this.gridSelf);
    this.pluginHost = new TreePlugins(this.gridSelf);
    this.platform = new TreePlatform(this.gridSelf);
    this.aliases = new TreeAliases(this.gridSelf);
    this.middlewareHost = new TreeMiddleware(this.gridSelf);
    this.io = new TreeIo(this.gridSelf);
    this.printer = new TreePrint(this.gridSelf, this.io);
    this.viewState = new TreeState(this.gridSelf);
  }

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    if (this.apiState?.intercept(name, detail, !!options.cancelable))
      return true;
    const ok = super.emit(name, detail, options);
    this.apiState?.record(name, detail, !!options.cancelable);
    return ok;
  }

  /** Lifecycle events of the platform layer ('ready', 'destroy', 'hydrated'). */
  announceLifecycle(name: string, detail: unknown): void {
    this.emit(name, detail, { cancelable: false });
  }

  /** Emits a queued batch event once the batch ends. */
  flushEmit(name: string, detail: unknown): void {
    super.emit(name, detail, { cancelable: false });
    this.apiState.record(name, detail, false);
  }
}
