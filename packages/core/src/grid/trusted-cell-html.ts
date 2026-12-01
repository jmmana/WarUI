import { renderGridCellText } from './renderer.js';

export type GridCellRenderMode = 'text' | 'html';
export interface GridSanitizerConfig {
  readonly allowedTags?: readonly string[];
  readonly allowedAttributes?: readonly string[];
}

export interface GridSanitizationResult {
  readonly fragment: DocumentFragment;
  readonly removedNodes: number;
  readonly removedAttributes: number;
}
export type GridHtmlSanitizer = (
  text: string,
  document: Document,
) => GridSanitizationResult;
export interface GridHtmlRendererOptions {
  readonly sanitizer?: GridHtmlSanitizer;
  readonly onSanitized?: (
    result: Omit<GridSanitizationResult, 'fragment'>,
  ) => void;
  readonly onWarning?: (message: string) => void;
}

const safeTags = new Set([
  'a',
  'b',
  'br',
  'code',
  'em',
  'i',
  'li',
  'ol',
  'p',
  's',
  'small',
  'span',
  'strong',
  'sub',
  'sup',
  'u',
  'ul',
]);
const safeAttributes = new Set(['dir', 'href', 'lang', 'title']);
const htmlNamespace = 'http://www.w3.org/1999/xhtml';
const droppedTags = new Set([
  'iframe',
  'object',
  'script',
  'style',
  'template',
]);

function safeHref(text: string, document: Document): boolean {
  try {
    const url = new URL(text, document.baseURI);
    return (
      url.protocol === 'https:' ||
      url.protocol === 'http:' ||
      url.protocol === 'mailto:'
    );
  } catch {
    return false;
  }
}

/** Parses in an inert template and rebuilds the allowed subtree without reparsing it. */
export function createGridHtmlSanitizer(
  config: GridSanitizerConfig = {},
): GridHtmlSanitizer {
  const tags = new Set(
    config.allowedTags?.filter((tag) => safeTags.has(tag)) ?? safeTags,
  );
  const attributes = new Set(
    config.allowedAttributes?.filter((attribute) =>
      safeAttributes.has(attribute),
    ) ?? safeAttributes,
  );
  return (text, document) => {
    const template = document.createElement('template');
    template.innerHTML = text;
    const fragment = document.createDocumentFragment();
    let removedNodes = 0;
    let removedAttributes = 0;
    function copy(parent: Node, target: Node): void {
      for (const node of Array.from(parent.childNodes)) {
        if (node.nodeType === 3) {
          target.appendChild(document.createTextNode(node.textContent ?? ''));
          continue;
        }
        if (node.nodeType !== 1) {
          removedNodes++;
          continue;
        }
        const element = node as Element;
        const tag = element.localName;
        if (element.namespaceURI !== htmlNamespace || droppedTags.has(tag)) {
          removedNodes++;
          removedAttributes += element.attributes.length;
          continue;
        }
        if (!tags.has(tag)) {
          removedNodes++;
          removedAttributes += element.attributes.length;
          copy(element, target);
          continue;
        }
        const clean = document.createElement(tag);
        for (const { name, value } of Array.from(element.attributes)) {
          if (
            attributes.has(name) &&
            (name !== 'href' || (tag === 'a' && safeHref(value, document)))
          ) {
            clean.setAttribute(name, value);
          } else {
            removedAttributes++;
          }
        }
        target.appendChild(clean);
        copy(element, clean);
      }
    }
    copy(template.content, fragment);
    return { fragment, removedNodes, removedAttributes };
  };
}

/** Creates one renderer per grid; missing or failing sanitizers fall back to text. */
export function createGridHtmlRenderer(options: GridHtmlRendererOptions = {}) {
  let warned = false;
  const warn = (message: string) => {
    if (warned) return;
    warned = true;
    (options.onWarning ?? console.warn)(message);
  };
  return (
    cell: HTMLElement,
    text: string,
    mode: GridCellRenderMode = 'text',
  ): void => {
    renderGridCellText(cell, text);
    if (mode !== 'html') return;
    if (!options.sanitizer) {
      warn('WarGrid HTML mode requires a sanitizer. Rendering literal text.');
      return;
    }
    let result: GridSanitizationResult;
    try {
      result = options.sanitizer(text, cell.ownerDocument);
    } catch {
      warn('WarGrid could not sanitize HTML. Rendering literal text.');
      return;
    }
    cell.replaceChildren(result.fragment);
    options.onSanitized?.({
      removedNodes: result.removedNodes,
      removedAttributes: result.removedAttributes,
    });
  };
}
