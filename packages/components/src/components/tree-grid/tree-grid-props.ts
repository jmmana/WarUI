import type { TreeColumn } from './tree-grid-types.js';
import type { TreeOptions } from './tree-model.js';
import type { TreeExpansionProps } from './tree-expansion.js';
import type { TreeColumnProps } from './tree-columns-ui.js';
import type { TreeQueryProps } from './tree-query.js';
import type { TreeSelectionProps } from './tree-selection.js';
import type { TreeEditingProps } from './tree-editing.js';
import type { TreeDndProps } from './tree-dnd.js';
import type { TreeRowsProps } from './tree-rows.js';
import type { TreeScaleProps } from './tree-scale.js';
import type { TreeServerProps } from './tree-server.js';
import type { TreeIoProps } from './tree-io.js';
import type { TreeA11yProps } from './tree-a11y.js';
import type { TreeIntlProps } from './tree-intl.js';
import type { TreeApiProps } from './tree-api.js';
import type { TreeMenuProps } from './tree-menu.js';
import type { TreeCommandProps } from './tree-commands.js';
import type { TreeToolbarProps } from './features/toolbar.js';
import type { TreeStatusProps } from './features/status.js';
import type { TreePluginProps } from './tree-plugins.js';
import type { TreePlatformProps } from './tree-platform.js';
import type { TreeAliasProps } from './tree-aliases.js';
import type { TreeRendererProps } from './features/renderers.js';
import type { TreeStateProps } from './tree-state.js';
import type { TreeImportOptions } from './features/importing.js';
import type { TreePrintOptions } from './tree-print.js';
import type { PropertyDeclarations } from 'lit';
import { OPTION_KEYS, KEBAB } from './tree-grid-options.js';
import { TreeExpansion } from './tree-expansion.js';
import { TreeColumnsUi } from './tree-columns-ui.js';
import { TreeQuery } from './tree-query.js';
import { TreeSelection } from './tree-selection.js';
import { TreeEditing } from './tree-editing.js';
import { TREE_DND_PROPERTIES } from './tree-dnd-properties.js';
import { TreeRows } from './tree-rows.js';
import { TreeScale } from './tree-scale.js';
import { TREE_SERVER_PROPERTIES } from './tree-server-properties.js';
import { TreeA11y } from './tree-a11y.js';
import { TreeIntl } from './tree-intl.js';
import { TreeApiState } from './tree-api.js';
import { TREE_MENU_PROPERTIES } from './tree-menu-properties.js';
import { TreeCommands } from './tree-commands.js';
import { TreePlugins } from './tree-plugins.js';
import { TreePlatform } from './tree-platform.js';
import { TreeAliases } from './tree-aliases.js';
import { TreePrint } from './tree-print.js';
import { TreeState } from './tree-state.js';
import { WarElement } from '../../base/war-element.js';

/** Properties of the tree grid: the attribute table, defaults and typed fields. */
// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging
export abstract class TreeGridProps extends WarElement {
  static override properties: PropertyDeclarations = {
    data: { attribute: false },
    dataSource: { attribute: false },
    columns: { attribute: false },
    treeColumn: { attribute: 'tree-column' },
    rowHeight: { attribute: 'row-height', type: Number },
    viewportRows: { attribute: 'viewport-rows', type: Number },
    indentSize: { attribute: 'indent-size', type: Number },
    label: {},
    emptyText: { attribute: 'empty-text' },
    noItemsText: { attribute: 'no-items-text' },
    sortModel: { attribute: false },
    filterModel: { attribute: false },
    ...Object.fromEntries(
      OPTION_KEYS.map((key) => {
        const attr = KEBAB[key];
        const numeric = [
          'defaultExpandDepth',
          'maxChildren',
          'childCacheTtlMs',
          'maxCachedNodes',
          'childPageSize',
          'asyncTransactionWaitMillis',
          'maxRestoreDepth',
        ].includes(key);
        const bool = [
          'emptyChildrenAsLeaf',
          'immutableData',
          'abortOnCollapse',
          'autoLoadOnDefaultExpand',
          'emitPerRowEvents',
          'caseSensitivePaths',
          'restoreLazyExpansion',
        ].includes(key);
        return [
          key,
          attr || numeric || bool
            ? {
                ...(attr ? { attribute: attr } : {}),
                ...(numeric ? { type: Number } : {}),
                ...(bool ? { type: Boolean } : {}),
              }
            : { attribute: false },
        ];
      }),
    ),
    ...TreeExpansion.properties,
    ...TreeColumnsUi.properties,
    ...TreeQuery.properties,
    ...TreeSelection.properties,
    ...TreeEditing.properties,
    ...TREE_DND_PROPERTIES,
    ...TreeRows.properties,
    ...TreeScale.properties,
    ...TREE_SERVER_PROPERTIES,
    ...TreeA11y.properties,
    ...TreeIntl.properties,
    ...TreeApiState.properties,
    ...TREE_MENU_PROPERTIES,
    ...TreeCommands.properties,
    toolbar: { attribute: false },
    toolbarRender: { attribute: false },
    statusBar: { attribute: false },
    ...TreePlugins.properties,
    ...TreePlatform.properties,
    ...TreeAliases.properties,
    rendererRecycling: { attribute: 'renderer-recycling', type: Boolean },
    rendererPoolSize: { attribute: 'renderer-pool-size', type: Number },
    exportOptions: { attribute: false },
    importOptions: { attribute: false },
    ...TreePrint.properties,
    ...TreeState.properties,
    totalRootCount: { attribute: 'total-root-count', type: Number },
  };

  declare data: readonly unknown[] | null | undefined;

  declare dataSource: unknown;

  declare columns: readonly TreeColumn[] | undefined;

  declare treeColumn: string | undefined;

  declare rowHeight: number | undefined;

  declare viewportRows: number;

  declare indentSize: number | undefined;

  declare label: string;

  declare emptyText: string;

  declare noItemsText: string;

  declare sortModel: readonly unknown[];

  declare filterModel: unknown;

  declare totalRootCount: number | undefined;

  constructor() {
    super();
    this.viewportRows = 60;
    this.label = 'Tree grid';
    this.emptyText = 'No data';
    this.noItemsText = 'No items';
    this.sortModel = [];
  }
}

// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging
export interface TreeGridProps
  extends
    Partial<Omit<TreeOptions, 'dataMode'>>,
    TreeExpansionProps,
    TreeColumnProps,
    TreeQueryProps,
    TreeSelectionProps,
    TreeEditingProps,
    TreeDndProps,
    TreeRowsProps,
    TreeScaleProps,
    TreeServerProps,
    TreeIoProps,
    TreeA11yProps,
    TreeIntlProps,
    TreeApiProps,
    TreeMenuProps,
    TreeCommandProps,
    TreeToolbarProps,
    TreeStatusProps,
    TreePluginProps,
    TreePlatformProps,
    TreeAliasProps,
    TreeRendererProps,
    TreeStateProps {
  importOptions?: TreeImportOptions;
  printOptions?: TreePrintOptions;
  dataMode?: TreeOptions['dataMode'];
  beforeRowExpand?: (detail: unknown) => unknown;
  beforeRowCollapse?: (detail: unknown) => unknown;
}
