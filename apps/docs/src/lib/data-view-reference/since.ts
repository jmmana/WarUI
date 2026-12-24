/**
 * The members each published version had, read from the types and the code of
 * that package. A member listed in none of them is new: its version is `next`.
 */
export default {
  '2.0.0': `
a11y a11yRole activeBreakpoint activePresetId addItem addItems addSortLevel adoptStyles
allowUnsafeHtml anchorKey announce applyPreset applySelection applyShareLink
applyTransaction applyView auditLayers autoLoad batchSelection batchUpdates beginEdit
breakpointBasis breakpoints cache cacheKeys canRedo canUndo cancel cancelChanges
cancelEdit cardTemplate cellValue chipFormatter chipGrouping clearAll clearAllScope
clearFilters clearHistory clearPersistedExpansion clearPersistedLayout clearPersistedState
clearSearch clearSelection clearSort closeDetail coarsePointerSafeguard collapseAll
collapseGroup collapseItem collapseLazyGroup collapsedGroups collation columnGap columns
commitEdit compactSlots comparators compare computeColumns concurrency confirmClearAll
connectedCallback copySelection data dataProvider dataSource defaultFilters
defaultPresetId defaultSort deleteItems deletePreset deleteView denseSlots density
densityTokens deselectGroup deselectKeys detail deviceProfiles disconnectedCallback
editing emptyContext emptyReason emptyTemplate equalHeightRows error errorMode
errorTemplate estimatedItemSize expandAll expandGroup expandItem expandLazyGroup
expandToItem expandedGroupKeys expandedGroups expandedItems exportData exportDataAsync
exportGroupedView expressionCombineMode facetCountsLoading facetState facetTick facetUi
facets fallbackTemplateKey fieldMap filter filterDebounce filterExpression flushSearch
focusIndex focusItem footerTemplate forceMediaRatio formatMessage formatting fuzzy gap
getA11yIssues getActiveFilters getActiveItem getCellProps getChangeSet getChanges
getColumnCount getExportRowCount getFieldValue getFilterExpression getFilters getGroups
getHeaderProps getItemByKey getItemLink getItemOffset getLayout getLazyGroups
getMatchRanges getMessage getMessageKeys getPageInfo getPresets getQueryState
getResolvedRole getResolvedTheme getRowProps getScrollState getSelection getSelectionModel
getShareLink getSort getState getTokenValue getViewState getVisibleRange goToPage
goToPagerPage gridColumns groupBy groupDataSource groupDescriptors groupHeaderLabel
groupHeaderTemplate groupIndent groupKeyEquals groupLoadMode groupOptions groupPageSize
groupStates groupToggle groupWindow grouped hasMore hasMoreAfter hasMoreBefore hasNextPage
headerTemplate highlight highlightMatches highlightText hoverActions imageError imageLoad
indexBar insertLocal insertPosition invalidateCache invertSelection isDirty isRtl
isSelected isStacked itemClass itemCount itemInteractive itemRemoved itemRendered
itemSizeChange itemState itemStyle itemTemplate itemUpdated items keepDataOnError keyField
keyFn keyboardNavigation lastPage layout layoutGroupHeaderTemplates layoutModes
layoutSkeletonTemplates layoutSwitcher layoutSwitcherPosition layoutTemplates listViews
load loadError loadFacetOptions loadGroup loadMore loadMoreGroup loadNextCursor
loadPresets loadState loadingDelay loadingTemplate localGroups locale masonryOrder
maxColumns maxGroupDepth maxSortLevels measureItem measureTable measureVirtualItem
mediaAltField mediaAspectRatio mediaFallbackSrc mediaFallbackTemplate mediaField mediaFit
mediaFocalPoint mediaLazy mediaLoaded mediaPlaceholder mediaPlaceholderTemplate
mediaRootMargin messages minItemWidth mode mountOverlay moveItem moveSortLevel multiSort
nextPage noResultsTemplate notifyChanged now onBreakpointChange onCacheHit onChipRemove
onClearAll onColumnsChange onDataChange onDuplicateKey onError onFacetCountsChange
onFilterChange onGroupExpand onItemClick onItemsChanged onLayoutChange onLayoutComplete
onLoadStateChange onMutationCommit onMutationPending onMutationRollback onPageChange
onPoll onPresetChange onQueryChange onQueryError onQueryStateChange onRequestCancelled
onRetry onRowsRendered onSearchChange onSearchInput onSearchScopeChange onSelectionChange
onSortChange onStreamComplete onStreamError onStripScroll onTransitionEnd
onTransitionStart openDetail openShortcutHelp operators optimistic packMasonry pageCount
pageIndex pageSize paging parseRatio parseValue part:aggregates part:badge part:batch-bar
part:batch-cancel part:batch-count part:batch-errors part:batch-save part:bulk-action
part:bulk-bar part:bulk-clear part:bulk-confirm part:bulk-more part:bulk-progress
part:bulk-summary part:bulk-undo part:cell part:chip part:chip-remove part:chips
part:clear-all part:confirm-accept part:confirm-cancel part:confirm-dialog
part:confirm-message part:confirm-title part:context-menu part:context-menu-title
part:deleted-marker part:description part:detail part:detail-toggle part:dirty-marker
part:drag-badge part:drag-handle part:drag-preview part:drop-indicator part:edit-form
part:edit-label part:editor part:editor-error part:editor-help part:editor-input
part:empty part:empty-item part:error part:error-marker part:facet part:facet-bar
part:facet-body part:facet-count part:facet-error part:facet-histogram part:facet-mode
part:facet-more part:facet-option part:facet-options part:facet-range-note
part:facet-search part:facet-toggle part:facets part:fallback part:file-browse
part:file-drop part:file-rejections part:footer part:grand-total part:group part:group-add
part:group-checkbox part:group-chip part:group-chips part:group-empty part:group-footer
part:group-header part:group-panel part:header part:history-bar part:history-list
part:history-redo part:history-undo part:image part:index-bar part:index-letter
part:item-link part:items part:layout-switcher part:limit-message part:load-more
part:load-more-end part:media part:pager part:pager-error part:pager-status
part:pending-marker part:placeholder part:preset-delete part:preset-error
part:preset-modified part:preset-name part:preset-save part:preset-select part:presets
part:print-notice part:reorder-live part:restore-notice part:retry part:row part:search
part:search-clear part:search-count part:search-hint part:search-input part:search-scope
part:select-all-banner part:select-all-checkbox part:selected-indicator
part:selection-checkbox part:selection-summary part:separator part:skeleton
part:skeleton-bar part:skeleton-row part:skeletons part:sort part:sort-add-level
part:sort-button part:sort-direction part:sort-level part:sort-level-actions
part:sort-level-direction part:sort-level-down part:sort-level-field part:sort-level-hint
part:sort-level-remove part:sort-level-up part:sort-levels part:sort-list part:sort-option
part:sort-reset part:state-error part:state-loading part:strip-controls part:subtitle
part:title part:toolbar part:tree-indent part:tree-loading part:tree-retry
part:tree-toggle part:upload-error part:upload-progress part:upload-remove
part:upload-retry part:zone-menu pausePolling pauseStream pauseWhenHidden pendingMutations
persistFields persistKey persistLayout pointerAdaptive polling pollingInterval preFacet
prefetch preserveFocus preserveScroll presetError presetModified presetSaving presetScope
presetStorage presets previousPage print query redo reflowBelow refresh refreshGroup
refreshGroups refreshIndicator refreshPage refreshStyles registerComparator
registerOperator reload reloadChildren remeasure remoteOperations removeFilter removeItems
removeSortLevel removeWithFocus renamePreset reorderOptions reorderable requestFacetCounts
requestUpdate resetItemSizes resetLayoutOverride resolveGap resolvedDir resolvedLocale
responsiveMode responsiveTemplates restoreScrollState resultCount resumePolling
resumeStream retry retryBatch retryPolicy retryQuery retrySave revealItem rowColumns
rowGap rowRenderCount rowTemplate safeHtml safeTemplate sanitizer saveChanges savePreset
saveView scrollAnchor scrollContainer scrollRestoration scrollToGroup scrollToGroupItem
scrollToIndex scrollToItem scrollToItemKey scrollToSelectedKey searchCaseSensitive
searchDebounceMs searchDraft searchFieldList searchFields searchInput searchMinLength
searchOnEnter searchPlaceholder searchScope searchScopeSelector searchSensitivity
searchText searchTimer searchable selectAll selectAllState selectEntireDataset selectGroup
selectItem selectKeys selectWhere selectedKeys selectionMode selectionOptions
separatorTemplate serializeFilter serverCapabilities serverFacets setDensity setFacetValue
setFilterExpression setItemField setLayout setLocale setPageSize setPagerContainerWidth
setQueryState setSearch setSearchScope setSort setState setTheme setViewState showClearAll
showFilterChips showRowHeader showSeparators showSortDirection showStripControls
showUnsorted shownColumns signal skeletonAnimation skeletonCount skeletonTemplate
slotContext slots snap sortDescriptors sortDropdownLabel sortLabel sortMenuOpen
sortOptions stateOptions stickyFooter stickyGroupHeaders stickyHeader stickyOffset
storageAdapter streamMode stripAtEnd stripAtStart stripItemWidth stripPage swapKey
tableReflow tableWidth templateContext templateSelector templates theme toggleGroup
toggleLocalGroup toggleSelectAll toggleSelection toolbarContext toolbarPosition total
transition transitionDuration transitionEasing transitionMaxItems treeData undo
unseenCount updateBreakpoints updateItems updateMode updateResponsiveColumns upsertItems
urlSync validate validateFilterExpression viewRendered virtual virtualization virtualize
visible visibleKeys war-action-mode-change war-active-item-change war-after-export
war-after-print war-aggregates-change war-animation-end war-animation-start war-batch-save
war-batch-save-error war-before-batch-save war-before-copy war-before-export
war-before-item-create war-before-item-drop war-before-items-delete war-before-print
war-breakpoint-change war-bulk-action-complete war-cache-hit war-children-load
war-children-load-error war-clear-all war-columns-change war-context-menu-action
war-context-menu-open war-copied war-data-change war-density-change war-detail-toggle
war-dirty-change war-drag-cancel war-drag-end war-drag-over war-drag-start war-edit-cancel
war-edit-commit war-edit-start war-editor-close war-editor-guard war-error
war-expansion-restore war-export-cancelled war-export-progress war-external-drop
war-file-drop-rejected war-files-drop war-filter-change war-focus-change
war-focus-restored war-focused-index-change war-group-by-change war-group-expand
war-group-load war-group-load-error war-group-toggle war-groups-change war-history-change
war-history-conflict war-image-error war-image-load war-index-jump war-item-activate
war-item-click war-item-create war-item-drop-inside war-item-measured war-item-not-found
war-item-receive war-item-remove war-item-reorder war-item-revealed war-item-saved
war-item-saving war-item-size-change war-item-toggle war-items-changed war-items-delete
war-layout-change war-load-error war-load-more war-load-state-change war-locale-change
war-locale-pack-load war-missing-message war-mutation-commit war-mutation-pending
war-mutation-rollback war-page-change war-page-size-change war-paging-state-change
war-persist-error war-poll war-prefetch war-preset-change war-query-change
war-query-state-change war-reach-end war-reach-start war-request-cancelled war-restore
war-results-announced war-retry war-role-change war-save-error war-scroll-to-complete
war-scroll-to-item war-scroll-to-item-failed war-search-change war-search-result-summary
war-search-scope-change war-selection-change war-selection-persist-warning
war-selection-rejected war-selection-restored war-selection-scope-change war-sort-change
war-state-change war-state-migrated war-state-persisted war-state-rejected
war-state-restored war-sticky-header-change war-theme-change war-transition-end
war-transition-start war-tree-error war-type-ahead-match war-upload-complete
war-upload-progress war-url-state-change war-validation-error war-view-applied
war-view-state-change war-views-change war-visible-column-range-change
war-visible-range-change war-zone-dragenter war-zone-dragleave
`,
  '2.1.0-rc.1': `
addEventListener autoScrollEdge autoScrollSpeed closeEditor dataAdapter exportAllGroups
lassoIntersectMode lassoModifierBehavior lassoSelection lassoThreshold onLassoEnd
onLassoStart openEditor optimisticUpdates part:announcer-polite part:dirty-highlight
part:editor-backdrop part:group-more part:lasso part:lazy-groups part:selection-area
part:tree-empty part:virtual-groups resetItem scrollToKey war-editor-open
war-group-export-progress war-item-hidden war-item-transfer war-lasso-end war-lasso-start
war-validation-change
`,
};
