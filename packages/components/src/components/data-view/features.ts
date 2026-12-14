import type { fuzzyMatch } from './fuzzy.js';
import type {
  builtInOperators,
  evaluateExpression,
  validateFilterExpression,
} from './expression.js';
import type {
  isFacetActive,
  matchesFacet,
  renderFacetPanel,
} from './facets.js';
import type { localPresetStorage, scopedState } from './presets.js';
import type { parseQueryState, serializeQueryState } from './querystate.js';
import type {
  flattenGroups,
  groupTreeFor,
  groupsSignature,
  listGroups,
} from './grouping.js';
import type {
  groupKeyOf,
  isGroupCollapsed,
  isGroupToggleEvent,
  setGroupsExpanded,
} from './groupexpand.js';
import type {
  clearPersistedExpansion,
  persistExpansion,
  restoreExpansion,
} from './groupstore.js';
import type { stickyFor, watchPinnedGroup } from './groupsticky.js';
import type { attachAggregates, grandTotalText } from './groupaggs.js';
import type { renderGroupPanel } from './grouppanel.js';
import type { renderIndexBar, scrollToIndex } from './groupindex.js';
import type { sectionGapFor, sectionStyle } from './groupgrid.js';
import type {
  expandToItem,
  flattenTree,
  renderTreeToggle,
  setItemExpanded,
  treeRowAttributes,
  treeVisible,
} from './grouptree.js';
import type {
  cancelChildren,
  loadChildren,
  reloadChildren,
} from './grouplazy.js';
import type {
  isDetailOpen,
  renderDetail,
  renderRowPrefix,
  setDetailOpen,
} from './groupdetail.js';
import type {
  deselectGroup,
  getSelection,
  groupSelectionState,
  renderGroupCheckbox,
  selectGroup,
} from './groupselect.js';
import type { isAutoExpanded, syncSearchGroups } from './groupsearch.js';
import type {
  getPageInfo,
  goToPagerPage,
  activeVariant,
  commitJump,
  pageSlice,
  pageWindow,
  refreshPaging,
  setPageSize,
  setPagerContainerWidth,
  renderPager,
} from './paging.js';
import type {
  getScrollState,
  restoreScrollState,
  saveScrollState,
  syncScrollRestore,
} from './scrollrestore.js';
import type { scrollToItemKey } from './scrolltokey.js';
import type {
  getItemOffset,
  measureItemHeight,
  measuredCount,
  scrollToIndexAligned,
  remeasure,
  resetItemSizes,
  sizedWindow,
} from './virtualoffsets.js';
import type {
  ariaColumnAttributes,
  ariaRowAttributes,
  directionalOverscan,
  columnWindow,
  engineWindow,
  getVisibleRange,
  gridColumns,
  gridWindow,
  navigateGrid,
  notifyColumnRange,
  notifyLayout,
  stableColumns,
} from './virtualengine.js';
import type {
  applySelection,
  clearSelection,
  getSelectionModel,
  isSelectable,
  isSelected,
  renderSelectAllBanner,
  selectAll,
  selectAllState,
  selectEntireDataset,
  toggleSelectAll,
  commitSelection,
  batchSelection,
  reconcileSelectionMode,
  renderSelectionCheckbox,
  setAnchorKey,
  syncSelection,
} from './selection.js';
import type {
  hiddenSelectedKeys,
  pruneSelection,
  renderSelectionBar,
  selectionSummary,
} from './selectionkeep.js';
import type {
  onRowFocus,
  rowTabindex,
  selectionKeydown,
} from './selectionkeys.js';
import type {
  activateItem,
  onRowClick,
  onRowDoubleClick,
  onRowEnter,
  renderItemLink,
} from './selectionactivate.js';
import type {
  bulkEnablement,
  confirmBulkAction,
  renderBulkBar,
  runBulkAction,
  undoBulkAction,
} from './selectionbulk.js';
import type {
  closeContextMenu,
  keyboardContextMenu,
  menuEscape,
  onRowContextMenu,
  positionMenu,
  renderContextMenu,
} from './selectionmenu.js';
import type {
  deselectKeys,
  invertSelection,
  scrollToSelectedKey,
  selectKeys,
  selectWhere,
} from './selectionapi.js';
import type { atLimit, limitSelection } from './selectionlimit.js';
import type {
  deserializeModel,
  renderRestoreNotice,
  serializeModel,
} from './selectionpersist.js';
import type {
  beginEdit,
  cancelEdit,
  commitEdit,
  validateEdit,
  editClick,
  editDblClick,
  editKeydown,
  editShortcut,
  renderEditor,
} from './edit.js';
import type {
  closeEditorForm,
  openEditorForm,
  renderEditorForm,
  saveEditorForm,
} from './editform.js';
import type { validateAll, validateValues } from './editvalidate.js';
import type {
  acceptChanges,
  forgetChange,
  getChanges,
  isDirty,
  renderDirty,
  trackChange,
} from './editdirty.js';
import type { addItem, isDraft, settleDraft } from './editcreate.js';
import type { moveItem, renderReorderHandle, retarget } from './reorder.js';
import type { evalDrop, isLocked } from './reorderrules.js';
import type { resolveRole, syncRoles } from './a11yroles.js';
import type { auditNames, syncNames } from './a11ynames.js';
import type { focusItem, getActiveItem, syncFocus } from './a11yfocus.js';
import type { getColumnCount, syncNav } from './a11ynav.js';
import type { announce, syncAnnouncer } from './a11yannounce.js';
import type { syncRing } from './a11yring.js';
import type {
  formatMessage,
  getMessage,
  getMessageKeys,
  getResolvedLocale,
  setLocale,
} from './i18n.js';
import type { formatCell, syncRelative } from './i18nformat.js';
import type { foldSearch } from './i18nsearch.js';
import type { bidiCell } from './i18nbidi.js';
import type { parseValue } from './i18nparse.js';
import type { applyPseudo, getLocaleCoverage } from './i18npseudo.js';
import type { syncIndex } from './i18nindex.js';
import type { resolveDir, syncDir } from './i18ndir.js';
import type { resolveTheme, syncTheme, themeAttributes } from './theme.js';
import type { contrastRatio, syncHighContrast } from './themehc.js';
import type { rowHeightFor, syncDensity } from './themedensity.js';
import type { isDisabledRow, syncStates } from './themestates.js';
import type { defaultSkeleton } from './themeskeleton.js';
import type { resolveMotion, syncMotion2 } from './thememotion.js';
import type { partReference, syncParts } from './themeparts.js';
import type { refreshStyles, syncConditional } from './themeconditional.js';
import type {
  adoptStyles,
  auditLayers,
  installStyle,
  layerCss,
} from './themelayers.js';
import type {
  getCellProps,
  getHeaderProps,
  getRowProps,
  syncUnstyled,
} from './themeheadless.js';
import type { setDensity, setTheme } from './themeswitch.js';
import type { portalTarget, syncScope } from './themescope.js';
import type { preparePrint, printView } from './themeprint.js';
import type { getState, setState, syncState } from './state.js';
import type {
  clearPersistedState,
  persistNow,
  restorePersisted,
  syncPersist,
} from './statepersist.js';
import type {
  buildTable,
  exportData,
  exportDataAsync,
  getExportRowCount,
  registerExporter,
} from './exportdata.js';
import type { copySelection, syncClipboard } from './clipboard.js';
import type {
  applyUntrusted,
  syncUrl,
  validateState,
  writeUrl,
} from './stateurl.js';
import type { getItemLink, revealItem, syncDeepLink } from './stateitems.js';
import type {
  applyView,
  deleteView,
  listViews,
  saveView,
} from './statesaved.js';
import type { createDataBus, syncBus } from './statebus.js';
import type {
  applyShareLink,
  getShareLink,
  syncShareLink,
} from './statelink.js';
import type { getTokenValue, syncTokens } from './themetokens.js';
import type { syncRestore } from './a11yrestore.js';
import type { syncAction } from './a11yaction.js';
import type { syncPosition } from './a11yposition.js';
import type { syncMotion } from './a11ymotion.js';
import type { syncForced } from './a11yforced.js';
import type { syncTarget } from './a11ytarget.js';
import type {
  closeShortcutHelp,
  openShortcutHelp,
  syncHelp,
} from './a11yhelp.js';
import type { renderFileDrop, renderUploadMark } from './filedrop.js';
import type {
  renderZoneMenu,
  zoneDrop,
  zoneOver,
  zonesActivate,
  zonesClear,
} from './reorderzones.js';
import type {
  effectFor,
  emptyTarget,
  hostAt,
  registerGroup,
  transferDrop,
  transferKeydown,
} from './reorderxfer.js';
import type {
  dragKeys,
  hideDragPreview,
  moveBlock,
  moveDragPreview,
  moveItems,
  showDragPreview,
} from './reordermulti.js';
import type {
  autoScroll,
  autoScrollStep,
  autoScrollStop,
} from './reorderscroll.js';
import type {
  isGrabbed,
  reorderFocusOut,
  reorderKeydown,
} from './reorderkey.js';
import type {
  itemState,
  persistCreate,
  renderRemoteMark,
  retrySave,
} from './editremote.js';
import type {
  canRedo,
  canUndo,
  clearHistory,
  recordHistory,
  redo,
  renderHistoryBar,
  undo,
} from './editundo.js';
import type {
  cancelChanges,
  getChangeSet,
  isBatchSaving,
  renderBatchBar,
  saveChanges,
} from './editbatch.js';
import type {
  deleteItems,
  deleteKeydown,
  isSoftDeleted,
  renderDeleteDialog,
  renderDeleteMark,
  restoreDeleted,
  softDeletedKeys,
} from './editdelete.js';
import type { applyTransaction } from './perfharness.js';
import type {
  focusIndex,
  focusedIndexOf,
  retainFocused,
  rovingTabindex,
  syncKeyboard,
  targetIndex,
} from './virtualkeys.js';
import type { syncPagingState, writePagingUrl } from './pagingstate.js';
import type {
  onBatchFailure,
  renderStates,
  runRetry,
  stateContext,
} from './pagingstates.js';
import type { planPrefetch, prefetchPages } from './pagingprefetch.js';
import type {
  acknowledgeNew,
  hasMoreAfter,
  hasMoreBefore,
  syncBidi,
  unseenCount,
} from './pagingbidi.js';
import type {
  feedArticleAttributes,
  loadNextCursor,
  syncCursor,
} from './pagingcursor.js';
import type {
  hasMore,
  loadMore,
  renderLoadMore,
  syncLoadMore,
} from './pagingmore.js';
import type { syncPaging } from './pagingremote.js';
import type {
  ariaForRow,
  buildRowModel,
  measureRow,
  scrollToGroup as scrollToGroupVirtual,
  scrollToItem as scrollToItemVirtual,
  setFocusedRow,
  setStickyOffset,
  virtualGroupWindow,
  windowRows,
} from './groupvirtual.js';
import type {
  collapseLazyGroup,
  expandLazyGroup,
  lazyGroupState,
  lazyGroupsOf,
  loadMoreGroup,
  loadMoreLabel,
  refreshGroup,
  refreshGroups,
  syncLazyGroups,
} from './grouplazysource.js';
import type {
  csvCell,
  exportGroupedView,
  getViewState,
  setViewState,
} from './groupexport.js';
import type { sanitizeDataViewHtml } from './sanitize.js';

/**
 * Opt-in feature registry. Heavy data-view logic lives in separate modules
 * that register themselves here when imported; the barrel (exports.ts)
 * imports all of them, a lean consumer may import only `war-data-view.ts`.
 */
export interface WarDataViewFeatureSet {
  fuzzyMatch?: typeof fuzzyMatch;
  builtInOperators?: typeof builtInOperators;
  evaluateExpression?: typeof evaluateExpression;
  validateFilterExpression?: typeof validateFilterExpression;
  isFacetActive?: typeof isFacetActive;
  matchesFacet?: typeof matchesFacet;
  renderFacetPanel?: typeof renderFacetPanel;
  localPresetStorage?: typeof localPresetStorage;
  scopedState?: typeof scopedState;
  parseQueryState?: typeof parseQueryState;
  serializeQueryState?: typeof serializeQueryState;
  sanitizeDataViewHtml?: typeof sanitizeDataViewHtml;
  groupTreeFor?: typeof groupTreeFor;
  flattenGroups?: typeof flattenGroups;
  listGroups?: typeof listGroups;
  isGroupToggleEvent?: typeof isGroupToggleEvent;
  isGroupCollapsed?: typeof isGroupCollapsed;
  setGroupsExpanded?: typeof setGroupsExpanded;
  groupKeyOf?: typeof groupKeyOf;
  persistExpansion?: typeof persistExpansion;
  restoreExpansion?: typeof restoreExpansion;
  clearPersistedExpansion?: typeof clearPersistedExpansion;
  stickyFor?: typeof stickyFor;
  watchPinnedGroup?: typeof watchPinnedGroup;
  attachAggregates?: typeof attachAggregates;
  grandTotalText?: typeof grandTotalText;
  renderGroupPanel?: typeof renderGroupPanel;
  renderIndexBar?: typeof renderIndexBar;
  scrollToIndex?: typeof scrollToIndex;
  sectionStyle?: typeof sectionStyle;
  sectionGapFor?: typeof sectionGapFor;
  flattenTree?: typeof flattenTree;
  treeVisible?: typeof treeVisible;
  setItemExpanded?: typeof setItemExpanded;
  expandToItem?: typeof expandToItem;
  treeRowAttributes?: typeof treeRowAttributes;
  renderTreeToggle?: typeof renderTreeToggle;
  loadChildren?: typeof loadChildren;
  cancelChildren?: typeof cancelChildren;
  reloadChildren?: typeof reloadChildren;
  renderDetail?: typeof renderDetail;
  renderRowPrefix?: typeof renderRowPrefix;
  setDetailOpen?: typeof setDetailOpen;
  isDetailOpen?: typeof isDetailOpen;
  renderGroupCheckbox?: typeof renderGroupCheckbox;
  selectGroup?: typeof selectGroup;
  deselectGroup?: typeof deselectGroup;
  getSelection?: typeof getSelection;
  groupSelectionState?: typeof groupSelectionState;
  syncSearchGroups?: typeof syncSearchGroups;
  isAutoExpanded?: typeof isAutoExpanded;
  exportGroupedView?: typeof exportGroupedView;
  getViewState?: typeof getViewState;
  setViewState?: typeof setViewState;
  csvCell?: typeof csvCell;
  pageSlice?: typeof pageSlice;
  syncPaging?: typeof syncPaging;
  engineWindow?: typeof engineWindow;
  getItemOffset?: typeof getItemOffset;
  scrollToItemKey?: typeof scrollToItemKey;
  getScrollState?: typeof getScrollState;
  restoreScrollState?: typeof restoreScrollState;
  saveScrollState?: typeof saveScrollState;
  syncScrollRestore?: typeof syncScrollRestore;
  announceScroll?: (host: object, text: string) => void;
  scrollToIndexAligned?: typeof scrollToIndexAligned;
  measureItemHeight?: typeof measureItemHeight;
  measuredCount?: typeof measuredCount;
  remeasure?: typeof remeasure;
  resetItemSizes?: typeof resetItemSizes;
  sizedWindow?: typeof sizedWindow;
  columnWindow?: typeof columnWindow;
  directionalOverscan?: typeof directionalOverscan;
  ariaColumnAttributes?: typeof ariaColumnAttributes;
  notifyColumnRange?: typeof notifyColumnRange;
  gridColumns?: typeof gridColumns;
  stableColumns?: typeof stableColumns;
  gridWindow?: typeof gridWindow;
  navigateGrid?: typeof navigateGrid;
  notifyLayout?: typeof notifyLayout;
  getVisibleRange?: typeof getVisibleRange;
  ariaRowAttributes?: typeof ariaRowAttributes;
  syncCursor?: typeof syncCursor;
  applySelection?: typeof applySelection;
  syncSelection?: typeof syncSelection;
  acceptChanges?: typeof acceptChanges;
  forgetChange?: typeof forgetChange;
  addItem?: typeof addItem;
  isDraft?: typeof isDraft;
  settleDraft?: typeof settleDraft;
  isGrabbed?: typeof isGrabbed;
  reorderFocusOut?: typeof reorderFocusOut;
  reorderKeydown?: typeof reorderKeydown;
  moveItem?: typeof moveItem;
  retarget?: typeof retarget;
  evalDrop?: typeof evalDrop;
  resolveRole?: typeof resolveRole;
  auditNames?: typeof auditNames;
  focusItem?: typeof focusItem;
  getActiveItem?: typeof getActiveItem;
  syncFocus?: typeof syncFocus;
  syncNav?: typeof syncNav;
  announce?: typeof announce;
  syncAnnouncer?: typeof syncAnnouncer;
  syncRing?: typeof syncRing;
  syncRestore?: typeof syncRestore;
  syncAction?: typeof syncAction;
  syncPosition?: typeof syncPosition;
  syncMotion?: typeof syncMotion;
  syncForced?: typeof syncForced;
  syncTarget?: typeof syncTarget;
  syncHelp?: typeof syncHelp;
  getMessage?: typeof getMessage;
  getMessageKeys?: typeof getMessageKeys;
  formatMessage?: typeof formatMessage;
  formatValue?: typeof formatCell;
  foldSearch?: typeof foldSearch;
  bidiCell?: typeof bidiCell;
  parseValue?: typeof parseValue;
  applyPseudo?: typeof applyPseudo;
  getLocaleCoverage?: typeof getLocaleCoverage;
  syncIndex?: typeof syncIndex;
  syncDir?: typeof syncDir;
  syncTheme?: typeof syncTheme;
  resolveTheme?: typeof resolveTheme;
  themeAttributes?: typeof themeAttributes;
  syncHighContrast?: typeof syncHighContrast;
  contrastRatio?: typeof contrastRatio;
  syncDensity?: typeof syncDensity;
  rowHeightFor?: typeof rowHeightFor;
  syncStates?: typeof syncStates;
  isDisabledRow?: typeof isDisabledRow;
  defaultSkeleton?: typeof defaultSkeleton;
  syncMotion2?: typeof syncMotion2;
  resolveMotion?: typeof resolveMotion;
  syncParts?: typeof syncParts;
  partReference?: typeof partReference;
  syncConditional?: typeof syncConditional;
  refreshStyles?: typeof refreshStyles;
  auditLayers?: typeof auditLayers;
  installStyle?: typeof installStyle;
  adoptStyles?: typeof adoptStyles;
  layerCss?: typeof layerCss;
  syncUnstyled?: typeof syncUnstyled;
  getRowProps?: typeof getRowProps;
  getCellProps?: typeof getCellProps;
  getHeaderProps?: typeof getHeaderProps;
  setTheme?: typeof setTheme;
  setDensity?: typeof setDensity;
  syncScope?: typeof syncScope;
  portalTarget?: typeof portalTarget;
  printView?: typeof printView;
  preparePrint?: typeof preparePrint;
  getState?: typeof getState;
  setState?: typeof setState;
  syncState?: typeof syncState;
  clearPersistedState?: typeof clearPersistedState;
  persistNow?: typeof persistNow;
  restorePersisted?: typeof restorePersisted;
  syncPersist?: typeof syncPersist;
  exportData?: typeof exportData;
  exportDataAsync?: typeof exportDataAsync;
  getExportRowCount?: typeof getExportRowCount;
  registerExporter?: typeof registerExporter;
  buildExportTable?: typeof buildTable;
  copySelection?: typeof copySelection;
  syncClipboard?: typeof syncClipboard;
  applyUntrusted?: typeof applyUntrusted;
  syncUrl?: typeof syncUrl;
  validateState?: typeof validateState;
  writeUrl?: typeof writeUrl;
  getItemLink?: typeof getItemLink;
  revealItem?: typeof revealItem;
  syncDeepLink?: typeof syncDeepLink;
  applyView?: typeof applyView;
  deleteView?: typeof deleteView;
  listViews?: typeof listViews;
  saveView?: typeof saveView;
  createDataBus?: typeof createDataBus;
  syncBus?: typeof syncBus;
  applyShareLink?: typeof applyShareLink;
  getShareLink?: typeof getShareLink;
  syncShareLink?: typeof syncShareLink;
  syncTokens?: typeof syncTokens;
  getTokenValue?: typeof getTokenValue;
  resolveDir?: typeof resolveDir;
  syncRelative?: typeof syncRelative;
  setLocale?: typeof setLocale;
  getResolvedLocale?: typeof getResolvedLocale;
  openShortcutHelp?: typeof openShortcutHelp;
  closeShortcutHelp?: typeof closeShortcutHelp;
  getColumnCount?: typeof getColumnCount;
  syncNames?: typeof syncNames;
  syncRoles?: typeof syncRoles;
  renderFileDrop?: typeof renderFileDrop;
  renderUploadMark?: typeof renderUploadMark;
  renderZoneMenu?: typeof renderZoneMenu;
  zoneDrop?: typeof zoneDrop;
  zoneOver?: typeof zoneOver;
  zonesActivate?: typeof zonesActivate;
  zonesClear?: typeof zonesClear;
  effectFor?: typeof effectFor;
  emptyTarget?: typeof emptyTarget;
  hostAt?: typeof hostAt;
  registerGroup?: typeof registerGroup;
  transferDrop?: typeof transferDrop;
  transferKeydown?: typeof transferKeydown;
  isLocked?: typeof isLocked;
  dragKeys?: typeof dragKeys;
  hideDragPreview?: typeof hideDragPreview;
  moveBlock?: typeof moveBlock;
  moveDragPreview?: typeof moveDragPreview;
  moveItems?: typeof moveItems;
  showDragPreview?: typeof showDragPreview;
  autoScroll?: typeof autoScroll;
  autoScrollStep?: typeof autoScrollStep;
  autoScrollStop?: typeof autoScrollStop;
  renderReorderHandle?: typeof renderReorderHandle;
  itemState?: typeof itemState;
  persistCreate?: typeof persistCreate;
  renderRemoteMark?: typeof renderRemoteMark;
  retrySave?: typeof retrySave;
  canRedo?: typeof canRedo;
  canUndo?: typeof canUndo;
  clearHistory?: typeof clearHistory;
  recordHistory?: typeof recordHistory;
  redo?: typeof redo;
  renderHistoryBar?: typeof renderHistoryBar;
  undo?: typeof undo;
  cancelChanges?: typeof cancelChanges;
  getChangeSet?: typeof getChangeSet;
  isBatchSaving?: typeof isBatchSaving;
  renderBatchBar?: typeof renderBatchBar;
  saveChanges?: typeof saveChanges;
  deleteItems?: typeof deleteItems;
  deleteKeydown?: typeof deleteKeydown;
  isSoftDeleted?: typeof isSoftDeleted;
  renderDeleteDialog?: typeof renderDeleteDialog;
  renderDeleteMark?: typeof renderDeleteMark;
  restoreDeleted?: typeof restoreDeleted;
  softDeletedKeys?: typeof softDeletedKeys;
  getChanges?: typeof getChanges;
  isDirty?: typeof isDirty;
  renderDirty?: typeof renderDirty;
  trackChange?: typeof trackChange;
  validateAll?: typeof validateAll;
  validateValues?: typeof validateValues;
  closeEditorForm?: typeof closeEditorForm;
  openEditorForm?: typeof openEditorForm;
  renderEditorForm?: typeof renderEditorForm;
  saveEditorForm?: typeof saveEditorForm;
  beginEdit?: typeof beginEdit;
  cancelEdit?: typeof cancelEdit;
  validateEdit?: typeof validateEdit;
  editErrors?: (host: object) => { field: string; message: string }[];
  commitEdit?: typeof commitEdit;
  editClick?: typeof editClick;
  editDblClick?: typeof editDblClick;
  editShortcut?: typeof editShortcut;
  editKeydown?: typeof editKeydown;
  renderEditor?: typeof renderEditor;
  deserializeSelection?: typeof deserializeModel;
  renderRestoreNotice?: typeof renderRestoreNotice;
  serializeSelection?: typeof serializeModel;
  atLimit?: typeof atLimit;
  limitSelection?: typeof limitSelection;
  deselectKeys?: typeof deselectKeys;
  invertSelection?: typeof invertSelection;
  scrollToSelectedKey?: typeof scrollToSelectedKey;
  selectKeys?: typeof selectKeys;
  selectWhere?: typeof selectWhere;
  closeContextMenu?: typeof closeContextMenu;
  keyboardContextMenu?: typeof keyboardContextMenu;
  menuEscape?: typeof menuEscape;
  onRowContextMenu?: typeof onRowContextMenu;
  positionMenu?: typeof positionMenu;
  renderContextMenu?: typeof renderContextMenu;
  renderBulkBar?: typeof renderBulkBar;
  runBulkAction?: typeof runBulkAction;
  confirmBulkAction?: typeof confirmBulkAction;
  undoBulkAction?: typeof undoBulkAction;
  bulkEnablement?: typeof bulkEnablement;
  activateItem?: typeof activateItem;
  onRowClick?: typeof onRowClick;
  onRowDoubleClick?: typeof onRowDoubleClick;
  onRowEnter?: typeof onRowEnter;
  renderItemLink?: typeof renderItemLink;
  rowTabindex?: typeof rowTabindex;
  onRowFocus?: typeof onRowFocus;
  selectionKeydown?: typeof selectionKeydown;
  renderSelectionBar?: typeof renderSelectionBar;
  hiddenSelectedKeys?: typeof hiddenSelectedKeys;
  selectionSummary?: typeof selectionSummary;
  pruneSelection?: typeof pruneSelection;
  clearSelection?: typeof clearSelection;
  getSelectionModel?: typeof getSelectionModel;
  isSelectable?: typeof isSelectable;
  isSelected?: typeof isSelected;
  renderSelectAllBanner?: typeof renderSelectAllBanner;
  selectAll?: typeof selectAll;
  selectAllState?: typeof selectAllState;
  selectEntireDataset?: typeof selectEntireDataset;
  toggleSelectAll?: typeof toggleSelectAll;
  setAnchorKey?: typeof setAnchorKey;
  renderSelectionCheckbox?: typeof renderSelectionCheckbox;
  anchorKeyOf?: (host: object) => string | number | undefined;
  commitSelection?: typeof commitSelection;
  batchSelection?: typeof batchSelection;
  reconcileSelectionMode?: typeof reconcileSelectionMode;
  applyTransaction?: typeof applyTransaction;
  focusIndex?: typeof focusIndex;
  focusedIndexOf?: typeof focusedIndexOf;
  retainFocused?: typeof retainFocused;
  rovingTabindex?: typeof rovingTabindex;
  syncKeyboard?: typeof syncKeyboard;
  targetIndex?: typeof targetIndex;
  syncPagingState?: typeof syncPagingState;
  writePagingUrl?: typeof writePagingUrl;
  onBatchFailure?: typeof onBatchFailure;
  renderStates?: typeof renderStates;
  runRetry?: typeof runRetry;
  stateContext?: typeof stateContext;
  prefetchPages?: typeof prefetchPages;
  planPrefetch?: typeof planPrefetch;
  syncBidi?: typeof syncBidi;
  hasMoreBefore?: typeof hasMoreBefore;
  hasMoreAfter?: typeof hasMoreAfter;
  unseenCount?: typeof unseenCount;
  acknowledgeNew?: typeof acknowledgeNew;
  loadNextCursor?: typeof loadNextCursor;
  feedArticleAttributes?: typeof feedArticleAttributes;
  loadMore?: typeof loadMore;
  syncLoadMore?: typeof syncLoadMore;
  renderLoadMore?: typeof renderLoadMore;
  hasMore?: typeof hasMore;
  refreshPaging?: typeof refreshPaging;
  activeVariant?: typeof activeVariant;
  commitJump?: typeof commitJump;
  setPagerContainerWidth?: typeof setPagerContainerWidth;
  setPageSize?: typeof setPageSize;
  getPageInfo?: typeof getPageInfo;
  goToPagerPage?: typeof goToPagerPage;
  renderPager?: typeof renderPager;
  pageWindow?: typeof pageWindow;
  buildRowModel?: typeof buildRowModel;
  windowRows?: typeof windowRows;
  virtualGroupWindow?: typeof virtualGroupWindow;
  setFocusedRow?: typeof setFocusedRow;
  measureRow?: typeof measureRow;
  setStickyOffset?: typeof setStickyOffset;
  scrollToGroupVirtual?: typeof scrollToGroupVirtual;
  scrollToItemVirtual?: typeof scrollToItemVirtual;
  ariaForRow?: typeof ariaForRow;
  syncLazyGroups?: typeof syncLazyGroups;
  expandLazyGroup?: typeof expandLazyGroup;
  collapseLazyGroup?: typeof collapseLazyGroup;
  loadMoreGroup?: typeof loadMoreGroup;
  loadMoreLabel?: typeof loadMoreLabel;
  refreshGroup?: typeof refreshGroup;
  refreshGroups?: typeof refreshGroups;
  lazyGroupsOf?: typeof lazyGroupsOf;
  lazyGroupState?: typeof lazyGroupState;
  groupsSignature?: typeof groupsSignature;
}

export const dataViewFeatures: WarDataViewFeatureSet = {};

export function registerDataViewFeatures(set: WarDataViewFeatureSet): void {
  Object.assign(dataViewFeatures, set);
}

export const facetId = (facet: { id?: string; field: string }): string =>
  facet.id ?? facet.field;
