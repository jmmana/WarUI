/** Methods about data, loading and editing. One `name|description` per line. */
export default `
addItem|Adds one new item and answers its key, or null when it was rejected.
addItems|Adds items through the provider.
updateItems|Updates items; replace swaps them instead of merging fields.
upsertItems|Updates the items that exist and adds the rest.
removeItems|Removes items given by key or object.
deleteItems|Runs the delete flow for the given keys, or for the selection.
applyTransaction|Adds, updates and removes in one step and answers the counts.
getItemByKey|The item with this key, or undefined.
setItemField|Sets one field of one item.
moveItem|Moves an item to a position and fires war-item-reorder.
notifyChanged|Draws again the items you changed in place.
visible|Keys and items now shown, in order.
visibleKeys|Keys now shown, in order.
load|Loads from the source.
reload|Loads again from the start.
refresh|Loads the current view again and keeps the items meanwhile.
retry|Repeats the last failed load.
cancel|Cancels the running request.
loadMore|Fetches the next batch and appends it; ignored while one is running.
loadNextCursor|Fetches the next batch with the latest cursor.
prefetch|Loads ahead in the given direction before the user gets there.
refreshPage|Loads the current page again.
goToPage|Loads the page with this index.
nextPage|Loads the next page.
previousPage|Loads the previous page.
lastPage|Loads the last page.
setPageSize|Changes the number of items per page; all shows every item.
getPageInfo|Current page, page size and totals.
setPagerContainerWidth|Internal: tells the pager how wide it is.
invalidateCache|Empties the cache of loaded pages.
pausePolling|Stops the automatic reloads for now.
resumePolling|Starts the automatic reloads again.
pauseStream|Stops adding items from the stream for now.
resumeStream|Adds streamed items again.
retrySave|Sends failed saves again, for one key or for all.
retryBatch|Sends a failed batch again.
itemState|Whether an item is idle, waiting for the server or failed.
beginEdit|Opens the editor of an item; false when it cannot be edited.
commitEdit|Validates and saves the open editor; answers the errors if it cannot.
cancelEdit|Closes the editor and keeps the original value.
validate|Runs the validators of the open editor and answers the errors, or null.
isDirty|True when the item, or any item, has unsaved changes.
getChanges|Original and current value of each changed field.
getChangeSet|Net changes since the last save: created, updated and deleted items.
saveChanges|Saves the pending changes; false when it fails.
cancelChanges|Discards the pending changes, including created and deleted items.
undo|Undoes the last change; false when there is none.
redo|Repeats the last undone change; false when there is none.
clearHistory|Empties the undo history.
`;
