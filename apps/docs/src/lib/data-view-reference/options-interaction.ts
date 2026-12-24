/** Options about selection, editing, state and accessibility. One `name|description` per line. */
export default `
selectionMode|Whether no item, one or several can be selected.
selectedKeys|Keys of the selected items.
selectionOptions|Settings of selection: checkboxes, limits and which items can be selected.
selectAllState|Whether all, some or none of the items of the page are selected.
onSelectionChange|Called when the selection changes.
anchorKey|Key where a range selection starts.
onLassoStart|Called when a drag selection starts.
onLassoEnd|Called when a drag selection ends or is cancelled.
autoScrollSpeed|How fast the list scrolls while a drag is near its edge.
itemInteractive|Makes items respond to click and keyboard.
onItemClick|Called when an item is activated.
hoverActions|When the actions of an item show: on hover, always or never.
pointerAdaptive|Adapts the controls to touch and mouse.
coarsePointerSafeguard|Keeps actions reachable without hover on touch screens.
keyboardNavigation|Settings of keyboard movement between items.
editing|Turns on editing of items and sets its fields and mode.
reorderable|Lets the user reorder items.
reorderOptions|Settings of reordering: handle, groups and validation.
canUndo|True when there is a change to undo.
canRedo|True when there is an undone change to repeat.
stateOptions|Turns on saving, restoring and exporting the view state.
persistLayout|Remembers the layout, density and columns between visits.
persistKey|Name under which the layout is remembered.
persistFields|Which layout settings are remembered.
storageAdapter|Where state is remembered; localStorage by default.
deviceProfiles|Turns on recommended settings for the kind of device.
scrollRestoration|Settings for returning to the previous scroll position.
a11y|Accessibility settings: labels and announcements.
a11yRole|Role of the list: list, grid or listbox; auto picks one.
locale|Locale used for text order, numbers and dates.
resolvedLocale|Locale in use after inheritance and fallback.
messages|Texts that replace the built-in ones.
formatting|Formats for numbers and dates.
theme|Color theme of the list.
devMode|False turns the configuration warnings off for this list; see loadDataViewWarnings.
onWarning|Called with each configuration warning: code, message, details and link.
suppressWarnings|Warning codes that are not reported.
allowUnsafeHtml|Lets safeHtml insert markup without cleaning it.
sanitizer|Function that cleans markup before it is inserted.
fieldMap|Which fields of an item hold its title, text and image.
`;
