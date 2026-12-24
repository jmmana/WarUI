/** Methods about saved state, theme, locale and accessibility. One `name|description` per line. */
export default `
getViewState|Grouping, sort, expansion, search and facets to save.
setViewState|Applies a saved view state.
saveView|Saves the current view under a name and answers its id.
applyView|Applies a saved view; false when it no longer exists.
deleteView|Deletes a saved view.
listViews|Ids and names of the saved views.
clearPersistedState|Forgets the remembered state.
getShareLink|A link that carries the current view.
applyShareLink|Applies a shared link; nothing changes when it is rejected.
getItemLink|A link that points to one item.
copySelection|Copies the selected items to the clipboard.
exportGroupedView|Text export of the view with its groups.
print|Prints the list.
announce|Announces a message to screen readers.
openShortcutHelp|Opens the list of keyboard shortcuts.
getA11yIssues|Accessibility problems found in the current setup.
getResolvedRole|Role in use: list, grid or listbox.
getRowProps|Attributes to put on your own row element.
getCellProps|Attributes to put on your own cell element.
getHeaderProps|Attributes to put on your own header element.
setTheme|Changes the color theme.
getResolvedTheme|Theme in use, with auto resolved.
getTokenValue|Current value of a CSS token on this list.
setDensity|Changes the density.
setLocale|Changes the locale and loads its texts if needed.
getMessage|A built-in or replaced text, with its parameters filled in.
formatMessage|Fills the parameters of a text.
adoptStyles|Adds the theme styles of the list to another shadow root.
mountOverlay|Places an overlay inside the list so it gets its theme.
refreshStyles|Applies styles again after an outside change.
auditLayers|Counts style rules outside CSS layers and uses of important.
safeTemplate|Draws a template and shows a fallback if it throws.
rowTemplate|Internal: draws one item with its wrapper.
`;
