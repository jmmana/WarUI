/** Renders a document to DOM and maps between DOM boundary points and model positions. */
import {
  applyValueStyle,
  isSafeCssValue,
  richTextValueAttr,
  richTextValueCss,
} from './rte-marks.js';
import {
  attrStr,
  type RichTextMark,
  type RichTextNode,
  type RichTextSchema,
} from './rte-schema.js';

export interface RichTextViewInfo {
  start: number;
  end: number;
  block: boolean;
}
export type RichTextViewMap = WeakMap<Node, RichTextViewInfo>;

const MARK_TAG: Record<string, string> = {
  bold: 'strong',
  italic: 'em',
  underline: 'u',
  strike: 's',
  code: 'code',
  subscript: 'sub',
  superscript: 'sup',
};

function markElement(doc: Document, m: RichTextMark): HTMLElement {
  if (m.type === 'link') {
    const a = doc.createElement('a');
    a.setAttribute('href', attrStr(m.attrs?.['href']));
    if (m.attrs?.['title']) a.title = attrStr(m.attrs['title']);
    return a;
  }
  const el = doc.createElement(MARK_TAG[m.type] ?? 'span');
  if (m.type === 'highlight') {
    const c = attrStr(m.attrs?.['color']);
    const mark = doc.createElement('mark');
    if (c && isSafeCssValue(c)) {
      mark.dataset['color'] = c;
      mark.style.setProperty('--war-rich-text-mark', c);
    }
    return mark;
  }
  if (richTextValueCss[m.type]) {
    el.dataset['mark'] = m.type;
    applyValueStyle(el, m.type, attrStr(m.attrs?.[richTextValueAttr[m.type]!]));
    return el;
  }
  if (!MARK_TAG[m.type]) el.dataset['mark'] = m.type;
  return el;
}

/** Renders the content of `doc` into `root`, filling `map`; returns nothing. */
export function renderInto(
  root: HTMLElement,
  node: RichTextNode,
  schema: RichTextSchema,
  map: RichTextViewMap,
  labels: { atom?: (n: RichTextNode) => string } = {},
): void {
  const d = root.ownerDocument;
  let pos = 0;
  const renderInline = (parent: HTMLElement, n: RichTextNode): void => {
    const marks = n.marks ?? [];
    let host: HTMLElement = parent;
    const wrappers: { el: HTMLElement; start: number }[] = [];
    // reuse the previous wrapper if marks continue (keeps adjacent runs in one element)
    for (const m of marks) {
      const last = host.lastElementChild as HTMLElement | null;
      if (
        last &&
        last.dataset['sig'] === m.type + JSON.stringify(m.attrs ?? {}) &&
        map.get(last)?.end === pos &&
        last.dataset['m'] === '1'
      )
        host = last;
      else {
        const el = markElement(d, m);
        el.dataset['sig'] = m.type + JSON.stringify(m.attrs ?? {});
        el.dataset['m'] = '1';
        map.set(el, { start: pos, end: pos, block: false });
        host.append(el);
        host = el;
        wrappers.push({ el, start: pos });
      }
    }
    if (n.type === 'text') {
      const text = d.createTextNode(n.text ?? '');
      map.set(text, { start: pos, end: pos + text.length, block: false });
      host.append(text);
      pos += text.length;
    } else {
      const el = renderLeaf(n);
      host.append(el);
    }
    for (
      let h: HTMLElement | null = host;
      h && h !== parent;
      h = h.parentElement
    ) {
      const info = map.get(h);
      if (info) info.end = pos;
    }
  };
  const renderLeaf = (n: RichTextNode): HTMLElement => {
    let el: HTMLElement;
    const a = n.attrs ?? {};
    switch (n.type) {
      case 'hard_break':
        el = d.createElement('br');
        break;
      case 'horizontal_rule':
        el = d.createElement('hr');
        break;
      case 'image': {
        el = d.createElement('img');
        el.setAttribute('src', attrStr(a['src']));
        el.setAttribute('alt', attrStr(a['alt']));
        if (a['title']) el.title = attrStr(a['title']);
        break;
      }
      default: {
        el = d.createElement('span');
        el.dataset['atom'] = n.type;
        el.contentEditable = 'false';
        el.textContent = labels.atom
          ? labels.atom(n)
          : a['label'] === undefined
            ? n.type
            : attrStr(a['label']);
        if (a['id'] !== undefined) el.dataset['id'] = attrStr(a['id']);
      }
    }
    el.dataset['node'] = n.type;
    map.set(el, {
      start: pos,
      end: pos + 1,
      block: !schema.nodes[n.type]?.isInline,
    });
    pos += 1;
    return el;
  };
  const renderBlock = (parent: HTMLElement, n: RichTextNode): void => {
    const t = schema.nodes[n.type];
    if (!t) return;
    if (t.isLeaf) {
      if (t.isInline) renderInline(parent, n);
      else parent.append(renderLeaf(n));
      return;
    }
    const a = n.attrs ?? {};
    let el: HTMLElement;
    switch (n.type) {
      case 'paragraph':
        el = d.createElement('p');
        break;
      case 'heading':
        el = d.createElement(
          `h${Math.min(6, Math.max(1, Number(a['level'] ?? 1)))}`,
        );
        break;
      case 'blockquote':
        el = d.createElement('blockquote');
        break;
      case 'code_block':
        el = d.createElement('pre');
        break;
      case 'bullet_list':
        el = d.createElement('ul');
        break;
      case 'ordered_list':
        el = d.createElement('ol');
        if (Number(a['start'] ?? 1) !== 1)
          el.setAttribute('start', attrStr(a['start']));
        break;
      case 'list_item':
        el = d.createElement('li');
        break;
      default:
        el = d.createElement('div');
    }
    el.dataset['node'] = n.type;
    const info: RichTextViewInfo = { start: pos, end: pos, block: true };
    map.set(el, info);
    pos += 1;
    parent.append(el);
    if (t.isTextblock) {
      for (const c of n.content ?? []) renderInline(el, c);
      if (
        !n.content?.length ||
        n.content[n.content.length - 1]!.type === 'hard_break'
      ) {
        const br = d.createElement('br');
        br.dataset['filler'] = '1';
        el.append(br);
      }
    } else for (const c of n.content ?? []) renderBlock(el, c);
    pos += 1;
    info.end = pos;
  };
  root.replaceChildren();
  for (const c of node.content ?? []) renderBlock(root, c);
  map.set(root, { start: 0, end: pos, block: true });
}

/** Maps a DOM boundary point to a model position. */
export function domToPos(
  map: RichTextViewMap,
  root: Node,
  node: Node,
  offset: number,
): number | null {
  const info = map.get(node);
  if (node.nodeType === 3) return info ? info.start + offset : null;
  if (node === root) {
    const child = node.childNodes[offset];
    const ci = child && map.get(child);
    if (ci) return ci.start;
    return map.get(root)?.end ?? null;
  }
  if (!info) {
    // an element we did not create (filler br etc.): use its parent
    return node.parentNode
      ? domToPos(
          map,
          root,
          node.parentNode,
          Array.prototype.indexOf.call(node.parentNode.childNodes, node),
        )
      : null;
  }
  const child = Array.from(node.childNodes).filter(
    (c) => !(c as HTMLElement).dataset?.['filler'],
  )[offset];
  const ci = child ? map.get(child) : undefined;
  if (ci) return ci.start;
  return info.block && !(node as HTMLElement).dataset?.['atom']
    ? info.end - 1
    : info.end;
}
/** Maps a model position to a DOM boundary point. */
export function posToDom(
  map: RichTextViewMap,
  root: HTMLElement,
  pos: number,
): { node: Node; offset: number } | null {
  const find = (el: Node): { node: Node; offset: number } | null => {
    const kids = Array.from(el.childNodes);
    for (let i = 0; i < kids.length; i++) {
      const k = kids[i]!;
      const info = map.get(k);
      if (!info) continue;
      if (k.nodeType === 3) {
        if (pos >= info.start && pos <= info.end)
          return { node: k, offset: pos - info.start };
        continue;
      }
      const isBlock = info.block;
      const inner = isBlock
        ? pos > info.start && pos < info.end
        : pos >= info.start && pos <= info.end;
      if (!inner) {
        if (!isBlock && pos === info.start && k.nodeName !== 'BR')
          return { node: el, offset: i };
        continue;
      }
      if (
        (k as HTMLElement).dataset?.['atom'] ||
        k.nodeName === 'IMG' ||
        k.nodeName === 'BR' ||
        k.nodeName === 'HR'
      )
        continue;
      const deeper = find(k);
      if (deeper) return deeper;
      return { node: k, offset: 0 };
    }
    // between children
    for (let i = 0; i < kids.length; i++) {
      const info = map.get(kids[i]!);
      if (info && info.start === pos) return { node: el, offset: i };
    }
    const lastInfo = kids.length ? map.get(kids[kids.length - 1]!) : undefined;
    if (lastInfo && lastInfo.end === pos)
      return { node: el, offset: kids.length };
    return null;
  };
  return find(root) ?? { node: root, offset: 0 };
}
