/** Framework-agnostic mount, hydration and teardown, importing no framework. */
import { renderToSVG, type SsrOptions } from './bar-chart-ssr.js';

type Handler = (detail?: unknown) => void;
export interface BarChartInstance {
  readonly root: SVGSVGElement;
  update(next: Partial<SsrOptions>): void;
  destroy(): void;
  on(type: string, handler: Handler): void;
  off(type: string, handler: Handler): void;
}

export interface Mismatch {
  path: string;
  reason: 'attribute' | 'text' | 'child-count' | 'tag';
  expected?: string;
  actual?: string;
}
export interface MountOptions extends SsrOptions {
  hydrate?: boolean;
  onHydrationMismatch?: (m: Mismatch) => void;
  recovery?: 'patch' | 'rerender';
}

function parse(doc: Document, svg: string): SVGSVGElement {
  const tpl = doc.createElement('template');
  tpl.innerHTML = svg;
  return tpl.content.firstElementChild as unknown as SVGSVGElement;
}

/** Copies the attributes of `next` that differ, and counts them. */
function applyAttributes(
  live: Element,
  next: Element,
  path: string,
  report?: (m: Mismatch) => void,
): number {
  let touched = 0;
  for (const attr of [...next.attributes])
    if (live.getAttribute(attr.name) !== attr.value) {
      report?.({
        path,
        reason: 'attribute',
        expected: `${attr.name}=${attr.value}`,
        actual: `${attr.name}=${live.getAttribute(attr.name) ?? ''}`,
      });
      live.setAttribute(attr.name, attr.value);
      touched += 1;
    }
  return touched;
}

/** Copies differing attributes and text from `next` into `live`, touching only differences. */
export function applyPatch(
  live: Element,
  next: Element,
  path = 'svg',
  report?: (m: Mismatch) => void,
): number {
  let touched = 0;
  if (live.tagName !== next.tagName) {
    report?.({
      path,
      reason: 'tag',
      expected: next.tagName,
      actual: live.tagName,
    });
    live.replaceWith(next);
    return 1;
  }
  touched += applyAttributes(live, next, path, report);
  if (live.children.length !== next.children.length) {
    report?.({
      path,
      reason: 'child-count',
      expected: String(next.children.length),
      actual: String(live.children.length),
    });
    live.replaceChildren(...[...next.children].map((c) => c.cloneNode(true)));
    return touched + 1;
  }
  if (!live.children.length && live.textContent !== next.textContent) {
    report?.({
      path,
      reason: 'text',
      expected: next.textContent ?? '',
      actual: live.textContent ?? '',
    });
    live.textContent = next.textContent;
    touched += 1;
  }
  [...next.children].forEach((child, i) => {
    touched += applyPatch(
      live.children[i]!,
      child,
      `${path}>${child.tagName}[${i}]`,
      report,
    );
  });
  return touched;
}

/** Creates the bar chart. */
export function createBarChart(
  container: HTMLElement,
  options: MountOptions,
): BarChartInstance {
  const doc = container.ownerDocument;
  const handlers = new Map<string, Set<Handler>>();
  let current: MountOptions = options;
  let root: SVGSVGElement;
  const emit = (type: string, detail?: unknown) =>
    handlers.get(type)?.forEach((h) => h(detail));
  const next = () => parse(doc, renderToSVG(current).svg);

  const existing = container.querySelector('svg');
  if (options.hydrate && existing) {
    root = existing;
    const diffs = applyPatch(root, next(), 'svg', options.onHydrationMismatch);
    if (diffs && options.recovery === 'rerender') {
      root.replaceWith((root = next()));
    }
    root.setAttribute('data-war-hydrated', '');
    queueMicrotask(() => emit('war-hydrated'));
  } else {
    container.replaceChildren((root = next()));
  }
  return {
    get root() {
      return root;
    },
    update(patchOptions) {
      current = { ...current, ...patchOptions };
      applyPatch(root, next());
      emit('update');
    },
    destroy() {
      handlers.clear();
      container.replaceChildren();
    },
    on(type, handler) {
      if (!handlers.has(type)) handlers.set(type, new Set());
      handlers.get(type)!.add(handler);
    },
    off(type, handler) {
      handlers.get(type)?.delete(handler);
    },
  };
}

/** Hydrates server markup, reusing the existing nodes. */
export function hydrateBarChart(
  container: HTMLElement,
  options: MountOptions,
): BarChartInstance {
  return createBarChart(container, { ...options, hydrate: true });
}

export { applyPatch as patch };
