# WarAppBar integrations

## APPB-A06-F06 — server rendering (#1762)

Import `renderToString` from `@warlockcode/warui/components/app-bar/app-bar-ssr` on the server, before importing other WarUI elements. It returns a promise of complete Lit Declarative Shadow DOM, including nested menu links, styles, localized search and actions. Pass `brandTitle`, `brandLogoSrc`, `brandHref`, `pageTitle`, `items`, `currentHref`, `showSearch`, `actions`, `surface`, `density`, and `lang` as needed.

The server and client must receive identical properties, locale, theme tokens and fonts. The default height follows the existing `--war-appbar-height` token (3.5rem); set that token to 64px in the application stylesheet when a 64px header is required. Load Lit's `@lit-labs/ssr-client/lit-element-hydrate-support.js` before importing Lit or WarUI on the client. Preserve the server DOM and assign the same object properties before releasing `defer-hydration`.

Scroll state is synchronized when the client attaches its scroll listener, including pages initially scrolled down. Unit tests verify serialized semantics and server execution without browser globals. CLS depends on application fonts, tokens, viewport and slotted content; a browser layout measurement is required to establish CLS = 0 for an application. Deno and Workers are not available in this offline worktree.

## APPB-A10-F03 — React external store (#1766)

`useAppBar(ref: WarAppBarRef)` exposes the immutable snapshot, `isScrolled`, `expandSearch()`, `collapseSearch()`, `closeAllMenus()` and `openMobileDrawer()`. Calls before attachment are no-ops. Place the hook in a child consumer: React updates that consumer, while its parent shell does not rerender. Calling the hook in the shell itself will update the shell. The ref must attach during the consumer's mount; remount the consumer when replacing the element.

The element's `subscribe(listener)` returns a disposer. `getSnapshot()` retains identity until semantic state changes; pixel-only scroll changes do not notify subscribers. The hook uses `useSyncExternalStore` and disposes its subscription on unmount. Imperative search and drawer interactions restore the external trigger's focus when closed. The framework-neutral live example uses the same element methods; React tests verify parent render isolation and cleanup.

## APPB-A10-F05 — Angular route context (#1766)

Register `provideWarAppBar()` at the shell and inject `WarAppBarService`. `attach(element, destroyRef?)` connects the root app bar. `connectRoute(activatedRoute, childDestroyRef)` consumes Angular Router `data` keys `pageTitle`, `breadcrumbs`, and `saveStatus`. Call it for the active routed child. `setPageMeta(meta, childDestroyRef?)` replaces metadata, `setSelection(count, childDestroyRef?)` changes contextual selection, and `reset()` clears all overrides. Signals `pageTitle`, `breadcrumbs`, `saveStatus`, and `selectionMode` are readonly.

The child DestroyRef clears its overrides. A revision guard ignores late emissions and teardown from a replaced route. Signal and element property assignments are synchronous; Lit commits the accessible heading and current breadcrumb during its next update. The demo simulates route activation through the component's `setPageMeta()` method; adapter tests exercise signal state and route disposal.

## APPB-A10-F09 — deferred hydration (#1766)

The SSR renderer marks the host `defer-hydration`. Load `@warlockcode/warui/components/app-bar/app-bar-hydrate` as the **first** client import (before any Lit or WarUI barrel), then call `element.hydrate(serverProperties)`. This assigns object properties before releasing Lit's deferred update and returns `updateComplete`. Lit's hydration markers bind events to existing nodes. Importing hydration support after Lit has already evaluated is unsupported.

The DOM test adopts DSD templates because happy-dom does not parse them natively, then verifies identity preservation through actual Lit hydration and initial scrolled-state synchronization. The example displays genuine SSR markup in an isolated JavaScript-free iframe; the adjacent client preview is a delay simulation, not a browser CLS benchmark. Real browser hydration and framework SSR deployments remain integration validation tasks.
