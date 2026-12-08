## Link column type with safe URLs (GRID-A07-F09)

`createLinkColumn({ type: 'link', href, hrefField, linkText, target,
allowedProtocols, onLinkClick, routerAdapter })` renders anchors from a row.
`href(row)` builds the URL and wins over `hrefField` (a field or dot path).
`linkText` is a string or a function of the row and defaults to the URL.

URLs are checked by `inspectLinkUrl`. The scheme is read from a normalized
probe: percent-decoded up to three rounds, with whitespace, control and
zero-width characters removed, case-insensitive. Only `http`, `https`, `mailto`
and `tel` pass by default (`allowedProtocols` replaces the list). URLs without
a scheme are relative and allowed. Empty values, URLs over 8192 characters and
any other scheme (`javascript:`, `data:`, `java%73cript:`) are blocked.

A blocked URL never becomes an `href`. The cell shows the text plus
`(blocked link)` unless `showBlockedIndicator` is false, and `onBlocked`
reports the reason. An empty value shows the text without an indicator.

`target: '_blank'` always sets `rel="noopener noreferrer"` and appends visually
hidden text `(opens in new tab)`. With a `routerAdapter`, a plain left click is
prevented and `navigate(href, row)` runs. Ctrl, Cmd, Shift, Alt and middle
clicks keep native behaviour. `onLinkClick({ href, row, text, routed, event })`
fires for every click. `handleCellKeydown(event, cell)` makes Enter on a
focused link cell activate the anchor. Text is written with `textContent`.
