---
'@warlockcode/warui': patch
---

`theme` now recolours the components that take it, also when the system scheme
says otherwise: audio player, carousel, dashboard layout, dock manager, grid
system, image comparer, image viewer, in-place editor, masonry, mega menu,
month and year picker, resizable box, signature pad, splitter, stepper and tour.

A theme switched while the page runs is followed: `data-theme` or
`data-war-theme` changed on the page, a section or any element around the
component.

What an app will see: these components, inside a `data-theme` or
`data-war-theme` section or with `theme` set, now get those colours. Your own
`--war-color-*` tokens still win. An outside override of `--_theme-*` (private)
no longer wins while a theme is forced.
