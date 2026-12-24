/** Options about layout, media and drawing. One `name|description` per line. */
export default `
layout|How items are arranged: list, grid, cards, strip, masonry or table.
layoutModes|Layouts the user can choose in the switcher.
layoutSwitcher|Shows the layout switcher.
layoutSwitcherPosition|Where the layout switcher sits in the toolbar.
onLayoutChange|Called when the layout changes, with the previous one and the source.
layoutTemplates|Item template of each layout.
layoutSkeletonTemplates|Loading placeholder of each layout.
layoutGroupHeaderTemplates|Group header template of each layout.
templates|Item templates by name, chosen with templateSelector.
templateSelector|Returns the name of the template for an item.
fallbackTemplateKey|Template used when the selected name does not exist.
itemTemplate|Draws the content of an item.
cardTemplate|Draws an item in the cards layout.
headerTemplate|Draws the content above the list.
footerTemplate|Draws the content below the list.
emptyTemplate|Draws the state of a list without items.
noResultsTemplate|Draws the state shown when search or filters match nothing.
loadingTemplate|Drawn while the first load runs.
skeletonTemplate|Draws one loading placeholder.
errorTemplate|Draws the state of a failed load.
separatorTemplate|Draws the separator between items.
showSeparators|Shows separators between items.
refreshIndicator|Drawn while items already shown are being reloaded.
loadingDelay|Milliseconds a load must last before the loading state shows.
skeletonCount|Number of loading placeholders, or auto to fill the space.
skeletonAnimation|Animation of the loading placeholders.
emptyReason|Why the list is empty: no data, no results or an error.
itemCount|Number of items the list shows now.
gap|Space between items: a token name or a CSS length.
rowGap|Space between rows; overrides gap.
columnGap|Space between columns; overrides gap.
minItemWidth|Smallest width of an item, used to work out the columns.
maxColumns|Largest number of columns; 0 means no limit.
gridColumns|Number of columns in use.
onColumnsChange|Called when the number of columns changes.
rowColumns|Columns of the row layout.
columns|Columns of the table layout.
showRowHeader|Shows the header above the row columns.
compactSlots|Columns or slots hidden in compact density.
denseSlots|Slots drawn closer together in dense layouts.
equalHeightRows|Gives the items of a row the same height.
masonryOrder|Whether masonry keeps the item order or balances the column heights.
onLayoutComplete|Called when masonry has been packed, with the column heights.
stripItemWidth|Width of an item in the strip layout, in pixels.
snap|Where the strip stops after scrolling.
showStripControls|Shows the previous and next buttons of the strip.
stripAtStart|True when the strip is at its start.
stripAtEnd|True when the strip is at its end.
onStripScroll|Called when the strip scrolls.
density|Spacing of the list: comfortable, standard or compact.
densityTokens|CSS custom properties that override the density.
responsiveMode|What the layout adapts to: its container, the viewport or nothing.
responsiveTemplates|Item templates by breakpoint.
breakpoints|Options to change from each width up.
breakpointBasis|Whether breakpoints measure the container or the viewport.
activeBreakpoint|Name of the breakpoint in use.
onBreakpointChange|Called when the breakpoint changes, with the options applied.
tableReflow|What a table does when it is narrow: stack, scroll or nothing.
reflowBelow|Width in pixels under which the table reflows.
tableWidth|Measured width of the table.
stickyHeader|Keeps the header in view while scrolling.
stickyFooter|Keeps the footer in view while scrolling.
stickyOffset|Distance in pixels from the top for sticky parts.
scrollContainer|What scrolls: the list itself or the page.
scrollAnchor|Item kept in place when the layout changes.
preserveFocus|Keeps the focused item focused when the layout changes.
transition|Animation when items or the layout change.
transitionDuration|Length of the animation in milliseconds.
transitionEasing|CSS easing of the animation.
transitionMaxItems|Above this number of items no animation runs.
onTransitionStart|Called when an animation starts.
onTransitionEnd|Called when an animation ends.
itemClass|Returns CSS classes for an item.
itemStyle|Returns CSS styles for an item.
itemRendered|Called after an item is first drawn.
itemUpdated|Called after an item is drawn again.
itemRemoved|Called after an item leaves the page.
viewRendered|Called after a draw, with the context of each drawn item.
onRowsRendered|Called after items are drawn.
rowRenderCount|Internal: how many times each item was drawn.
highlight|Settings for marking the searched text in items.
mediaField|Field that holds the image of an item.
mediaAltField|Field that holds the alternative text of the image.
mediaAspectRatio|Aspect ratio of the images, such as 16/9.
mediaFit|Whether images cover or are contained in their box.
mediaLazy|Loads images only when they come near the view.
mediaRootMargin|How far outside the view lazy images start to load.
mediaFallbackSrc|Image shown when an image fails to load.
mediaPlaceholder|Image shown while an image loads.
mediaPlaceholderTemplate|Draws the placeholder of an image.
mediaFallbackTemplate|Draws the content of a failed image.
mediaFocalPoint|Point kept visible when an image is cropped.
forceMediaRatio|Gives every image box the same aspect ratio.
mediaLoaded|Internal: images already loaded.
imageLoad|Called when an image loads.
imageError|Called when an image fails, and says whether a fallback is used.
virtual|Draws only the items near the view.
virtualize|Turns virtualization of groups on, or sets it up.
virtualization|Settings of virtualization.
estimatedItemSize|Expected height of an item in pixels, before it is measured.
itemSizeChange|Called when the measured height of an item changes.
indexBar|Alphabetical jump bar over the top-level groups.
`;
