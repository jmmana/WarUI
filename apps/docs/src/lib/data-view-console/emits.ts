/**
 * The events each method can send, as `method|names without war-`. A method
 * not listed sends none. The console test calls every method and checks them.
 */
export default `
addItem|before-item-create data-change items-changed
addItems|data-change items-changed
addSortLevel|query-state-change sort-change
applySelection|selection-change
clearAll|clear-all filter-change query-state-change search-change
clearFilters|focus-change query-state-change search-change
clearHistory|history-change
clearSearch|query-state-change search-change
clearSelection|selection-change
clearSort|query-state-change sort-change
collapseGroup|group-toggle
copySelection|before-copy copied
deleteItems|before-items-delete data-change groups-change items-changed items-delete search-result-summary
deselectGroup|selection-change
deselectKeys|selection-change
expandItem|item-toggle
exportData|after-export before-export
exportDataAsync|after-export export-progress
focusIndex|focused-index-change
focusItem|active-item-change focus-change
groupWindow|visible-range-change
insertLocal|data-change items-changed
invertSelection|selection-change
load|data-change
measureVirtualItem|item-measured
moveItem|data-change item-reorder
refresh|data-change
reload|data-change
removeItems|data-change groups-change items-changed search-result-summary
removeWithFocus|data-change groups-change items-changed search-result-summary
restoreScrollState|restore
retry|data-change
retryQuery|data-change
revealItem|item-revealed scroll-to-complete scroll-to-item
savePreset|preset-change
saveView|views-change
scrollToItemKey|scroll-to-complete scroll-to-item
scrollToKey|focus-change scroll-to-complete scroll-to-item
scrollToSelectedKey|scroll-to-complete scroll-to-item
searchInput|groups-change query-state-change search-change search-result-summary
selectAll|selection-change
selectEntireDataset|selection-change selection-scope-change
selectGroup|selection-change
selectItem|selection-change
selectKeys|selection-change
selectWhere|selection-change
setDensity|density-change
setFilterExpression|filter-change groups-change query-state-change search-result-summary
setItemField|groups-change search-result-summary
setLayout|layout-change
setLocale|locale-change locale-pack-load
setPageSize|page-size-change
setQueryState|groups-change query-state-change search-result-summary
setSearch|groups-change query-state-change search-change search-result-summary
setSearchScope|query-state-change search-scope-change
setSort|query-state-change sort-change
setState|state-restored
setTheme|theme-change
swapKey|data-change groups-change items-changed search-result-summary
toggleGroup|group-expand
toggleSelectAll|selection-change
toggleSelection|selection-change
updateItems|data-change items-changed
upsertItems|data-change items-changed
`;
