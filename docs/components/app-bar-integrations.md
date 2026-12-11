# WarAppBar integrations

## APPB-A06-F06 — server rendering (#1762)

Import `renderToString` from `@warlockcode/warui/components/app-bar/app-bar-ssr` on the server, before importing other WarUI elements. It returns a promise of complete Lit Declarative Shadow DOM, including nested menu links, styles, localized search and actions. Pass `brandTitle`, `brandLogoSrc`, `brandHref`, `pageTitle`, `items`, `currentHref`, `showSearch`, `actions`, `surface`, `density`, and `lang` as needed.

The server and client must receive identical properties, locale, theme tokens and fonts. The default height follows the existing `--war-appbar-height` token (3.5rem); set that token to 64px in the application stylesheet when a 64px header is required. Load Lit's `@lit-labs/ssr-client/lit-element-hydrate-support.js` before importing Lit or WarUI on the client. Preserve the server DOM and assign the same object properties before releasing `defer-hydration`.

Scroll state is synchronized when the client attaches its scroll listener, including pages initially scrolled down. Unit tests verify serialized semantics and server execution without browser globals. CLS depends on application fonts, tokens, viewport and slotted content; a browser layout measurement is required to establish CLS = 0 for an application. Deno and Workers are not available in this offline worktree.
