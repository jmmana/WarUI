/**
 * HTML help to DOM nodes. The source is parsed into a document that runs and
 * loads nothing, and only new elements with allowed attributes come out of it.
 */
import { parseSafeUrl } from './help-link.js';
import type { WarPropertyHelp } from './help-types.js';

const TAGS =
  'p br em strong b i u s code pre kbd ul ol li dl dt dd a h1 h2 h3 h4 h5 h6 table thead tbody tr th td blockquote hr span div sub sup img';
const ATTRIBUTES = 'href src alt title colspan rowspan lang dir';

/** Never kept, nor what they hold, whatever the app allows. */
const DROPPED = new Set(
  'script style iframe frame frameset object embed applet template noscript noembed noframes svg math form input button select textarea option base meta link title xmp plaintext audio video source track canvas portal'.split(
    ' ',
  ),
);
/** Never kept, whatever the app allows. */
const BANNED =
  /^(?:on.*|xmlns.*|.*:.*|style|id|name|class|srcdoc|srcset|action|formaction|formtarget|ping|background|is|part|slot|data|poster|cite|longdesc|lowsrc|dynsrc|manifest|profile|codebase|code|archive|usemap|popover|popovertarget|command|commandfor|autofocus)$/;

/** A Markdown or HTML help text is cut at this many characters. */
export const HELP_LENGTH = 20_000;

interface Rules {
  /** Unset, any element or attribute that the floor lets through. */
  readonly tags: ReadonlySet<string> | undefined;
  readonly attributes: ReadonlySet<string> | undefined;
  readonly removed: string[];
}

export interface Sanitized {
  readonly nodes: readonly Node[];
  /** `script`, `img@onerror`: what was taken out. */
  readonly removed: readonly string[];
}

/** True for an address the attribute of this element may hold. */
function isSafeAddress(tag: string, name: string, value: string): boolean {
  if (name === 'href') return tag === 'a' && !!parseSafeUrl(value);
  if (name !== 'src')
    // No other attribute may hold an address that runs.
    return !/^(?:javascript|vbscript|data):/i.test(
      value.replace(/[\u0000-\u0020]/g, ''),
    );
  if (tag !== 'img') return false;
  if (/^data:image\/(?:png|jpe?g|gif|webp|avif)[;,]/i.test(value.trim()))
    return true;
  const url = parseSafeUrl(value);
  return !!url && /^https?:$/.test(url.protocol);
}

function setSafeAttributes(from: Element, to: Element, rules: Rules): void {
  const tag = to.localName;
  for (const { name, value } of from.attributes) {
    const isKept =
      (rules.attributes?.has(name) ?? true) &&
      !BANNED.test(name) &&
      isSafeAddress(tag, name, value);
    if (isKept) to.setAttribute(name, value);
    else rules.removed.push(`${tag}@${name}`);
  }
}

/** The allowed copy of a node; an unknown element gives what is inside. */
function createSafeNodes(node: Node, rules: Rules): Node[] {
  if (node.nodeType === Node.TEXT_NODE)
    return [document.createTextNode(node.textContent ?? '')];
  if (node.nodeType !== Node.ELEMENT_NODE) return [];
  const element = node as Element;
  const tag = element.localName.toLowerCase();
  const isHtml = element.namespaceURI === 'http://www.w3.org/1999/xhtml';
  if (!isHtml || DROPPED.has(tag)) {
    rules.removed.push(tag);
    return [];
  }
  const inside = [...element.childNodes].flatMap((child) =>
    createSafeNodes(child, rules),
  );
  if (!(rules.tags?.has(tag) ?? true) || !/^[a-z][a-z0-9]*$/.test(tag)) {
    rules.removed.push(tag);
    return inside;
  }
  const copy = document.createElement(tag);
  setSafeAttributes(element, copy, rules);
  copy.append(...inside);
  return [copy];
}

type Policy = { createHTML(source: string): string };
let policy: Policy | undefined;

/** The source as a Trusted Types page accepts it. */
function getTrusted(
  source: string,
  own?: WarPropertyHelp['sanitizerPolicy'],
): string {
  if (own) return own.createHTML(source) as string;
  const types = (
    globalThis as unknown as {
      trustedTypes?: {
        createPolicy(name: string, rules: Policy): Policy;
      };
    }
  ).trustedTypes;
  if (!types) return source;
  // The policy only feeds the inert parser below.
  policy ??= types.createPolicy('war-property-grid-help', {
    createHTML: (text) => text,
  });
  return policy.createHTML(source);
}

/**
 * The safe nodes of a piece of HTML. When it cannot be parsed, or the app's
 * sanitizer fails, the source comes back as plain text.
 */
export function parseHelpHtml(
  source: string,
  {
    sanitizer,
    sanitizerPolicy,
    allowedTags,
    allowedAttributes,
  }: WarPropertyHelp = {},
): Sanitized {
  const removed: string[] = [];
  // Your sanitizer takes the place of the default lists, never of the floor.
  const getSet = (list: readonly string[] | undefined, unset: string) => {
    const used = list ?? (sanitizer ? undefined : unset.split(' '));
    return used && new Set(used);
  };
  const rules: Rules = {
    tags: getSet(allowedTags, TAGS),
    attributes: getSet(allowedAttributes, ATTRIBUTES),
    removed,
  };
  try {
    const capped = source.slice(0, HELP_LENGTH);
    const clean = sanitizer ? String(sanitizer(capped)) : capped;
    const parsed = new DOMParser().parseFromString(
      getTrusted(clean, sanitizerPolicy),
      'text/html',
    );
    // What a parser moves to the head is not shown, but it is reported.
    for (const node of parsed.head.children) removed.push(node.localName);
    const nodes = [...parsed.body.childNodes].flatMap((node) =>
      createSafeNodes(node, rules),
    );
    return { nodes, removed };
  } catch {
    return { nodes: [document.createTextNode(source)], removed };
  }
}
