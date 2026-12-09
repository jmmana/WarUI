# Bounded auto-height (GRID-A25-F14)

`createAutoHeightLayout` takes `minVisibleRows`, `maxVisibleRows` and
`maxHeight` (px, header included) in the `auto-height` layout. The height follows
the content between the minimum and the cap. When both caps are set the smaller
one wins, and a cap wins over the minimum. Above the cap `isVirtualized()` is
true and the element scrolls; only its height and overflow change, so scroll
position and focus stay.
