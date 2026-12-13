/** Server-side rendering helpers: deterministic markup, ids, streaming, islands, fallback. */

export interface WarButtonStaticProps {
  label: string;
  variant?: string;
  size?: string;
  intent?: string;
  disabled?: boolean;
  loading?: boolean;
  href?: string;
  type?: 'button' | 'submit' | 'reset';
  id?: string;
}

const escapes: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};
export function warButtonEscape(value: string): string {
  return value.replace(/[&<>"']/g, (char) => escapes[char] ?? char);
}

/** Deterministic id sequence: same seed and call order give the same ids on server and client. */
export function warButtonIdFactory(scope = 'war-button'): () => string {
  let counter = 0;
  return () => `${scope}-${++counter}`;
}

/** Markup for the host element; attribute order is fixed so output is stable. */
export function warButtonRenderHost(
  props: WarButtonStaticProps,
  idFactory?: () => string,
): string {
  const attrs: string[] = [];
  const id = props.id ?? idFactory?.();
  if (id) attrs.push(`id="${warButtonEscape(id)}"`);
  for (const key of ['variant', 'size', 'intent'] as const)
    if (props[key])
      attrs.push(`${key}="${warButtonEscape(props[key])}"`);
  if (props.href) attrs.push(`href="${warButtonEscape(props.href)}"`);
  if (props.type) attrs.push(`type="${props.type}"`);
  if (props.disabled) attrs.push('disabled');
  if (props.loading) attrs.push('loading');
  return `<war-button${attrs.length ? ' ' + attrs.join(' ') : ''}>${warButtonEscape(props.label)}</war-button>`;
}

/** No-JS fallback: a native button or link carrying the same attributes. */
export function warButtonRenderFallback(props: WarButtonStaticProps): string {
  const label = warButtonEscape(props.label);
  const id = props.id ? ` id="${warButtonEscape(props.id)}"` : '';
  const busy = props.loading ? ' aria-busy="true"' : '';
  if (props.href && !props.disabled)
    return `<a${id} href="${warButtonEscape(props.href)}"${busy}>${label}</a>`;
  return `<button${id} type="${props.type ?? 'button'}"${props.disabled || props.loading ? ' disabled' : ''}${busy}>${label}</button>`;
}

/** Wraps the element in a native fallback shown until the element is defined. */
export function warButtonRenderProgressive(
  props: WarButtonStaticProps,
  idFactory?: () => string,
): string {
  const id = props.id ?? idFactory?.();
  const resolved = { ...props, id };
  return `${warButtonRenderHost(resolved)}<noscript>${warButtonRenderFallback({ ...props, id: id ? `${id}-fallback` : undefined })}</noscript>`;
}

/** A server component may import this module; it never touches browser globals. */
export function warButtonUsesBrowserGlobals(source: string): string[] {
  const found = new Set<string>();
  const pattern =
    /(?<![\w.$'"`])(window|document|navigator|localStorage|sessionStorage|HTMLElement|customElements|matchMedia)\b(?=\s*[.([=]|\s*\))/g;
  for (const match of source
    .replace(/\/\/.*$|\/\*[\s\S]*?\*\//gm, '')
    .matchAll(pattern))
    found.add(match[1] as string);
  return [...found].sort();
}

/** Client-boundary directive for modules that attach behaviour. */
export function warButtonClientBoundary(source: string): string {
  return /^\s*['"]use client['"]/.test(source)
    ? source
    : `'use client';\n${source}`;
}

export interface WarButtonStreamChunk {
  html: string;
  resolved: boolean;
}

/**
 * Streams a placeholder per pending button immediately, then each resolved
 * button's markup. A placeholder reserves the same inline size via a class so
 * layout does not shift when the real markup arrives.
 */
export async function* warButtonStream(
  pending: readonly Promise<WarButtonStaticProps>[],
  idFactory: () => string = warButtonIdFactory(),
): AsyncGenerator<WarButtonStreamChunk> {
  const ids = pending.map(() => idFactory());
  for (const id of ids)
    yield {
      html: `<war-button id="${id}" loading aria-busy="true" data-placeholder></war-button>`,
      resolved: false,
    };
  const remaining = new Map(
    pending.map((promise, index) => [
      index,
      promise.then((props) => ({ index, props })),
    ]),
  );
  while (remaining.size) {
    const { index, props } = await Promise.race(remaining.values());
    remaining.delete(index);
    yield {
      html: `<template data-replace="${ids[index]}">${warButtonRenderHost({ ...props, id: ids[index] })}</template>`,
      resolved: true,
    };
  }
}

export type WarButtonIslandStrategy =
  'load' | 'idle' | 'visible' | 'interaction';

export function warButtonIslandAttributes(
  strategy: WarButtonIslandStrategy,
): string {
  return `data-war-island="${strategy}"`;
}

export interface WarButtonIslandController {
  hydrated: Set<Element>;
  dispose(): void;
}

/** Hydrates marked islands per strategy; `hydrate` loads the module for one element. */
export function warButtonHydrateIslands(
  root: ParentNode,
  hydrate: (element: Element) => void,
  schedule: {
    idle?: (callback: () => void) => void;
    visible?: (element: Element, callback: () => void) => () => void;
  } = {},
): WarButtonIslandController {
  const hydrated = new Set<Element>();
  const cleanups: (() => void)[] = [];
  const run = (element: Element) => {
    if (hydrated.has(element)) return;
    hydrated.add(element);
    hydrate(element);
  };
  for (const element of root.querySelectorAll('[data-war-island]')) {
    const strategy = element.getAttribute('data-war-island');
    if (strategy === 'load') run(element);
    else if (strategy === 'idle')
      (schedule.idle ?? ((cb) => setTimeout(cb, 0)))(() => run(element));
    else if (strategy === 'visible' && schedule.visible)
      cleanups.push(schedule.visible(element, () => run(element)));
    else {
      // interaction, or visible without observer support: first pointer or key input.
      const once = () => {
        element.removeEventListener('pointerdown', once);
        element.removeEventListener('keydown', once);
        element.removeEventListener('focusin', once);
        run(element);
      };
      element.addEventListener('pointerdown', once);
      element.addEventListener('keydown', once);
      element.addEventListener('focusin', once);
      cleanups.push(() => {
        element.removeEventListener('pointerdown', once);
        element.removeEventListener('keydown', once);
        element.removeEventListener('focusin', once);
      });
    }
  }
  return { hydrated, dispose: () => cleanups.forEach((fn) => fn()) };
}
