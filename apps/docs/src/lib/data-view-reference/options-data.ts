/** Options about data, loading and paging. One `name|description` per line. */
export default `
data|The items to show: an array, or a source to read them from.
items|Items loaded by the current source, in order.
keyField|Field that holds the key of an item.
keyFn|Function that returns the key of an item; used instead of keyField.
autoLoad|Loads from the source when the element connects.
query|The request last sent to the source.
rawSource|What dataSource was set to when it is a server or paged source.
dataProvider|Provider that reads and writes items for the list.
remoteOperations|Which operations the server does, so the list does not repeat them.
paging|How pages are requested from the source and shown.
pageIndex|Zero-based index of the current page.
pageSize|Number of items on a page.
pageCount|Number of pages, or null while the total is unknown.
total|Number of items at the source, or null when unknown.
hasMore|True when the source has more items to load.
hasMoreAfter|True when items exist after the loaded window.
hasMoreBefore|True when items exist before the loaded window.
loadState|Where loading stands: idle, loading, loaded, empty or failed.
error|The error of the last failed load.
errorMode|How a failed load is shown.
loadError|Called when a load fails, with the error and the request.
keepDataOnError|Keeps the items on screen when a reload fails.
retryPolicy|How many times and how long apart a failed load is retried.
cache|Settings of the cache of loaded pages.
cacheKeys|Keys of the requests now held in the cache.
concurrency|What happens to a request still running when a new one starts.
updateMode|How an answer is applied to the items already shown.
streamMode|How items that arrive in a stream are added.
insertPosition|Where new items are placed.
preserveScroll|Keeps the scroll position when the items change.
pollingInterval|Milliseconds between automatic reloads; 0 turns them off.
pauseWhenHidden|Stops the automatic reloads while the page is hidden.
polling|True while automatic reloads are running.
optimistic|Shows a change before the server confirms it, and undoes it on failure.
pendingMutations|Keys of the items whose change the server has not confirmed.
unseenCount|Number of new items added outside the visible part of the list.
onDataChange|Called when the items change.
onDuplicateKey|Called when two items have the same key.
onError|Called when a load fails.
onItemsChanged|Called when items are added, updated or removed.
onLoadStateChange|Called when loadState changes.
onStreamComplete|Called when a stream ends.
onStreamError|Called when a stream fails.
onRequestCancelled|Called when a request is cancelled.
onRetry|Called before a failed load is tried again.
onPoll|Called on each automatic reload.
onCacheHit|Called when a request is answered from the cache.
onMutationPending|Called when a change is sent to the server.
onMutationCommit|Called when the server confirms a change.
onMutationRollback|Called when a change is undone after a failure.
onPageChange|Called when the page changes.
onQueryChange|Called when the request for the source changes.
onQueryError|Called when a server query fails.
onQueryStateChange|Called when sort, search or filters change.
serverFacets|Facet counts as answered by the server.
requestFacetCounts|Asks the source for facet counts with each query.
onFacetCountsChange|Called when the facet counts of the server change.
facetCountsLoading|True while facet counts are being loaded.
signal|Internal: abort signal of the running request or export.
`;
