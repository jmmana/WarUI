/** Methods about layout, groups, search and selection. One `name|description` per line. */
export default `
getLayout|The layout in use.
resetLayoutOverride|Goes back to the layout set in code after a user choice.
clearPersistedLayout|Forgets the remembered layout settings.
remeasure|Measures the items again after a size change outside the list.
measureVirtualItem|Records the height of an item and answers the scroll correction.
getItemOffset|Distance in pixels from the start to the item at an index.
resetItemSizes|Forgets measured heights from an index on.
getVisibleRange|First and last index now in view.
getColumnCount|Number of columns in use.
measureTable|Measures the table and reflows it if needed.
focusItem|Focuses the item with this key; false when it is not shown.
focusIndex|Moves focus to the item at an index and scrolls it into view.
getActiveItem|The item with keyboard focus.
revealItem|Turns pages, opens groups and scrolls until the item is in view.
scrollToSelectedKey|Scrolls to the given or selected item; false when not found.
getScrollState|Scroll position to save.
restoreScrollState|Returns to a saved scroll position.
scrollToGroup|Scrolls to a group.
scrollToGroupItem|Opens the group of an item and scrolls to it.
toggleGroup|Opens or closes a group.
toggleLocalGroup|Opens or closes the group with this key, as a user action.
expandGroup|Opens a group.
collapseGroup|Closes a group.
expandAll|Opens all groups, down to a level.
collapseAll|Closes all groups, down to a level.
groupWindow|Internal: which grouped rows to draw for a scroll position.
refreshGroup|Drops the items of one group and loads its first page again.
refreshGroups|Cancels what is running and loads the group headers again.
getLazyGroups|State of each group loaded from the server.
expandLazyGroup|Opens a remote group and loads it.
collapseLazyGroup|Closes a remote group.
loadMoreGroup|Loads the next page of a remote group.
clearPersistedExpansion|Forgets which groups were open.
openDetail|Opens the detail of an item.
closeDetail|Closes the detail of an item.
expandItem|Shows the children of a tree item.
collapseItem|Hides the children of a tree item.
expandToItem|Opens the parents of a tree item.
reloadChildren|Loads the children of a tree item again.
selectKeys|Adds keys to the selection; answers how many were added.
deselectKeys|Removes keys from the selection; answers how many were removed.
selectAll|Selects every item of the current page.
toggleSelectAll|Selects or clears the current page, like the header checkbox.
selectEntireDataset|Selects everything, including items not loaded yet.
selectWhere|Selects the items for which the predicate is true.
invertSelection|Flips the selection of the items that can be selected.
clearSelection|Clears the selection; false when there was none.
isSelected|True when the item is selected.
selectGroup|Selects the items of a group.
deselectGroup|Clears the items of a group from the selection.
getSelectionModel|Selection as a model that also covers items not loaded.
applySelection|Applies one user gesture on an item, following the selection mode.
searchInput|Types a value in the search box, with its debounce.
clearSearch|Empties the search.
setSearchScope|Narrows the search to one field.
searchFieldList|Fields that can be searched.
clearSort|Removes every sort level.
moveSortLevel|Changes the order of two sort levels.
removeSortLevel|Removes one sort level.
sortLabel|Text that describes the sort in force.
registerComparator|Names a comparator that sort options can use.
registerOperator|Names an operator that filter expressions can use.
getFilterExpression|The filter expression in force.
setFilterExpression|Sets the filter expression and answers its problems.
validateFilterExpression|Lists the problems of an expression without applying it.
renamePreset|Renames a stored preset.
deletePreset|Deletes a stored preset.
`;
