/** Options about search, sort, filters and groups. One `name|description` per line. */
export default `
searchText|Text of the search in force.
searchDraft|Internal: text typed in the search box and not yet applied.
searchTimer|Internal: timer of the pending search.
searchPlaceholder|Placeholder of the search box.
searchCaseSensitive|Makes search match upper and lower case exactly.
searchSensitivity|Which differences of case and accent the search takes into account.
searchScopeSelector|Shows a selector of the field to search.
onSearchInput|Called on each keystroke in the search box.
onSearchChange|Called when the search applied to the list changes.
onSearchScopeChange|Called when the searched field changes.
filter|Function that says whether an item is shown.
filterExpression|Tree of conditions that filters the items.
serializeFilter|Turns the filter expression into what the server expects.
filterDebounce|Milliseconds to wait before a filter change applies.
operators|Custom operators for filter expressions, by name.
onFilterChange|Called when a facet or filter changes.
facetUi|Internal: which facet panels are open and what is typed in them.
facetTick|Internal: counter that redraws the facets.
preFacet|Internal: items before the facet filters, used for counts.
showFilterChips|Shows a chip for each active filter.
chipGrouping|Whether chips are shown per facet or per value.
chipFormatter|Returns the text of a filter chip.
onChipRemove|Called when a filter chip is removed.
showClearAll|Shows the button that clears all filters.
clearAllScope|What the clear all button resets.
confirmClearAll|Asks before clearing everything.
onClearAll|Called after everything is cleared.
presetScope|Which parts of the view a preset saves.
defaultPresetId|Preset applied when the list loads.
activePresetId|Id of the applied preset.
presetError|Message of the last preset that failed to load or save.
presetSaving|True while a preset is being saved.
onPresetChange|Called when the applied preset changes.
compare|Function that orders two items.
sortOptions|Sort choices offered to the user.
sortDescriptors|Sort levels in force.
defaultSort|Sort used until the user chooses one.
sortDropdownLabel|Label of the sort control.
showUnsorted|Offers a choice that removes the sort.
showSortDirection|Shows the button that reverses the sort.
sortMenuOpen|True while the sort menu is open.
onSortChange|Called when the sort changes.
toolbarPosition|Whether the toolbar is above or below the list.
groupBy|Fields or function the items are grouped by.
groupOptions|Order, labels and limits of the groups.
groupDataSource|Source that loads groups and their items from a server.
groupDescriptors|Descriptors of the current groups.
groupStates|Internal: load state of each remote group.
grouped|True when the items are grouped.
groupHeaderTemplate|Draws the header of a group.
groupHeaderLabel|Returns the text of a group header.
groupKeyEquals|Says whether two group keys are the same group.
groupIndent|Pixels of indent per group level.
maxGroupDepth|Largest number of group levels.
groupLoadMode|Whether remote groups load when opened or in advance.
groupPageSize|Number of items loaded per page of a group.
groupToggle|Called when a group is opened or closed.
onGroupExpand|Called when a group is expanded.
stickyGroupHeaders|Keeps the header of the current group in view.
collapsedGroups|Keys of the collapsed groups.
expandedGroupKeys|Keys of the groups now expanded.
treeData|How items form a tree: parents, children and loading.
detail|Settings of the expandable detail of an item.
expandedItems|Keys of the items whose detail or children are open.
`;
