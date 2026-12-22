/**
 * Hydration test helpers: put server markup in an element before it is
 * connected, so the client hydrates it as a browser would. Test-only; not shipped.
 * Import `@lit-labs/ssr-client/lit-element-hydrate-support.js` first in the test.
 */

/** Connects a `tag` (already defined) that holds the declarative shadow root of `markup`. */
export function mountServerShadow(markup: string, tag: string): HTMLElement {
  const element = document.createElement(tag);
  const [, attributes = ''] = /<[\w-]+((?:\s+[\w-]+(?:="[^"]*")?)*)\s*>/.exec(markup) ?? [];
  for (const [, name, value = ''] of attributes.matchAll(/([\w-]+)(?:="([^"]*)")?/g))
    element.setAttribute(name!, value.replaceAll('&quot;', '"').replaceAll('&amp;', '&'));
  const shadow = /<template[^>]*shadowroot(?:mode)?="open"[^>]*>([\s\S]*)<\/template>/.exec(markup);
  element.attachShadow({ mode: 'open' }).innerHTML = shadow?.[1] ?? '';
  document.body.append(element);
  return element;
}
