/** Events. One `name|description` per line. */
export default `
war-action-mode-change|The row actions change between shown and menu mode.
war-active-item-change|Keyboard focus moves to another item.
war-after-export|An export has finished.
war-after-print|The print dialog has closed.
war-aggregates-change|The totals of the groups or the list change.
war-animation-end|An animation ends.
war-animation-start|An animation starts.
war-batch-save|A batch of changes has been saved.
war-batch-save-error|A batch of changes could not be saved.
war-before-batch-save|A batch is about to be saved; can be cancelled.
war-before-copy|The selection is about to be copied; can be cancelled.
war-before-export|An export is about to run; can be cancelled.
war-before-item-create|An item is about to be created; can be cancelled.
war-before-item-drop|A dragged item is about to be dropped; can be cancelled.
war-before-items-delete|Items are about to be deleted; can be cancelled.
war-before-print|The print dialog is about to open.
war-breakpoint-change|Another breakpoint applies.
war-bulk-action-complete|An action on the selection has finished, with what worked and what failed.
war-bus-error|A handler on the event bus failed.
war-cache-hit|A request was answered from the cache.
war-children-load|The children of a tree item loaded.
war-children-load-error|The children of a tree item failed to load.
war-clear-all|Search, filters and sort were cleared.
war-columns-change|The number of columns changes.
war-context-menu-action|An entry of the context menu is chosen.
war-context-menu-open|The context menu opens.
war-copied|The selection was copied, with the text.
war-copy-error|Copying to the clipboard failed.
war-data-change|The items change.
war-density-change|The density changes.
war-detail-toggle|A detail opens or closes.
war-dirty-change|The number of unsaved changes changes.
war-drag-cancel|A drag is cancelled.
war-drag-end|A drag ends.
war-drag-over|A dragged item is over a new position.
war-drag-start|A drag is about to start; can be cancelled.
war-edit-cancel|Editing is abandoned.
war-edit-commit|An edit is saved in the item.
war-edit-start|Editing is about to start; can be cancelled.
war-editor-close|The editor closes.
war-editor-guard|The editor is about to close with changes; can be cancelled.
war-editor-open|The editor opens.
war-error|Something failed, with the error.
war-expansion-restore|Remembered open groups were applied.
war-export-cancelled|An export was cancelled.
war-export-error|A part of an export failed.
war-export-progress|A long export advances.
war-export-warning|An export left something out or changed it.
war-external-drop|Something from outside is dropped on a zone.
war-file-drop-rejected|A dropped file was not accepted.
war-files-drop|Files are dropped on the list.
war-filter-change|The filters change.
war-focus-change|Focus moves to another item.
war-focus-restored|Focus was put back after the items changed.
war-focused-index-change|The index of the focused item changes.
war-group-by-change|The grouping fields change.
war-group-expand|A group opens.
war-group-export-progress|A grouped export loads its pages.
war-group-load|A remote group has loaded.
war-group-load-error|A remote group failed to load.
war-group-toggle|A group opens or closes.
war-groups-change|The groups change.
war-history-change|The undo history changes.
war-history-conflict|An undo could not apply because the data changed.
war-image-error|An image fails to load.
war-image-load|An image loads.
war-index-jump|The user jumps to a letter of the index bar.
war-item-activate|An item that is not disabled is activated: by the click or double-click that selectionOptions.activationTrigger names, or by Enter when it names any.
war-item-click|Every click on an item, disabled ones too, with or without selectionOptions; keys send none.
war-item-create|An item was created.
war-item-drop-inside|An item is dropped onto another item.
war-item-hidden|The focused or targeted item is no longer shown.
war-item-measured|The height of an item is measured again.
war-item-not-found|An item asked for cannot be shown; it may offer to clear the filters.
war-item-receive|Items arrive from another list.
war-item-remove|Items leave for another list.
war-item-reorder|An item moved to another position.
war-item-revealed|An item asked for is now in view.
war-item-saved|The server saved a new or changed item.
war-item-saving|Changes are being sent to the server.
war-item-size-change|The measured size of an item changes.
war-item-toggle|A tree item opens or closes.
war-item-transfer|Items move between lists.
war-items-changed|Items were added, updated or removed.
war-items-delete|Items were deleted.
war-lasso-end|A lasso selection ends.
war-lasso-start|A lasso selection starts.
war-layout-change|The layout or density changes.
war-load-error|A load failed.
war-load-more|The list asks for more items.
war-load-state-change|loadState changes.
war-locale-change|The locale changes.
war-locale-pack-load|The texts of a locale loaded or failed to load.
war-missing-message|A text is missing in the locale.
war-mutation-commit|The server confirmed a change.
war-mutation-pending|A change is on its way to the server.
war-mutation-rollback|A change was undone after a failure.
war-page-change|The page changes.
war-page-size-change|The page size changes.
war-paging-state-change|The page or page size changes.
war-persist-error|Saving or reading remembered state failed.
war-poll|An automatic reload runs.
war-prefetch|Pages are asked for ahead of the view.
war-preset-change|The applied preset changes.
war-print-warning|A print is very long; can be cancelled.
war-query-change|The request for the source changes.
war-query-state-change|Sort, search or filters change.
war-reach-end|The view reaches the end of the loaded items.
war-reach-start|The view reaches the start of the loaded items.
war-request-cancelled|A request was cancelled.
war-restore|A scroll position was restored.
war-results-announced|The number of results was announced to screen readers.
war-retry|A failed load is about to be tried again.
war-role-change|The role of the list changes.
war-save-error|An edit could not be saved.
war-scroll-to-complete|A scroll to an item has finished.
war-scroll-to-item|The list scrolls to an item asked for.
war-scroll-to-item-failed|A scroll to an item could not be done.
war-search-change|The applied search changes.
war-search-result-summary|A search finished, with its number of matches.
war-search-scope-change|The searched field changes.
war-selection-change|The selection changes.
war-selection-persist-warning|The selection is too long to remember in full.
war-selection-rejected|A selection was not allowed.
war-selection-restored|A remembered selection was applied.
war-selection-scope-change|The selection switches between picked items and all items.
war-sort-change|The sort changes.
war-state-change|The view state changes.
war-state-migrated|An old stored state was converted.
war-state-persisted|The view state was stored.
war-state-rejected|A stored or given state was not accepted.
war-state-restored|A view state was applied.
war-sticky-header-change|Another group header stays in view.
war-theme-change|The theme changes.
war-transaction-applied|A transaction changed the data; the detail has the counts.
war-transition-end|A layout animation ends.
war-transition-start|A layout animation starts.
war-tree-error|The tree data is invalid.
war-type-ahead-match|Typing letters moved focus to an item.
war-upload-complete|The upload of an item has finished.
war-upload-progress|An upload advances.
war-url-state-change|The view state in the address changes.
war-validation-change|The validation errors of the editor change.
war-validation-error|A value did not pass validation.
war-view-applied|A saved view is applied.
war-view-state-change|Grouping, expansion, sort or search change.
war-views-change|The saved views change.
war-visible-column-range-change|The range of columns in view changes.
war-visible-range-change|The range of items in view changes.
war-zone-dragenter|A dragged item enters a drop zone.
war-zone-dragleave|A dragged item leaves a drop zone.
`;
