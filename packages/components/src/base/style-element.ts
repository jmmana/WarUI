import { unsafeHTML } from 'lit/directives/unsafe-html.js';

/**
 * Renders a style element with dynamic CSS; server rendering cannot bind text inside one.
 * `</` is escaped (still the same CSS string), so no value can close the element.
 */
export function renderStyleElement(css: string) {
  return unsafeHTML(`<style>${css.replaceAll('</', '<\\/')}</style>`);
}
