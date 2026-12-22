/** A small element tree over the XML scanner, for the parts of an Office package. */
import { scanXml, type XmlToken } from './scan-xml.js';

export interface XmlNode {
  readonly name: string;
  readonly attributes: Readonly<Record<string, string>>;
  readonly children: XmlNode[];
  text: string;
}

/** Called when an element ends; returning true keeps it out of the tree. */
export type XmlVisitor = (node: XmlNode, parent: XmlNode) => boolean | void;

const maxDepth = 64;

function closeNode(stack: XmlNode[], visit: XmlVisitor | undefined): void {
  const node = stack.pop()!;
  const parent = stack[stack.length - 1];
  if (parent && !visit?.(node, parent)) parent.children.push(node);
}

/**
 * The document element inside a root node. `visit` lets a large part be read
 * element by element without keeping them all.
 */
export function parseXmlTree(
  xml: string,
  createError: (message: string) => Error,
  visit?: XmlVisitor,
): XmlNode {
  const root: XmlNode = { name: '', attributes: {}, children: [], text: '' };
  const stack = [root];
  for (const token of scanXml(xml, createError) as Iterable<XmlToken>) {
    if (token.kind === 'text') stack[stack.length - 1]!.text += token.text;
    else if (token.kind === 'close') {
      if (stack.length > 1) closeNode(stack, visit);
    } else {
      const { name, attributes } = token;
      stack.push({ name, attributes, children: [], text: '' });
      if (stack.length > maxDepth) throw createError('XML nested too deeply.');
      if (token.selfClosing) closeNode(stack, visit);
    }
  }
  while (stack.length > 1) closeNode(stack, visit);
  return root.children[0] ?? root;
}

/** The first child with this name. */
export const getChild = (
  node: XmlNode | undefined,
  name: string,
): XmlNode | undefined => node?.children.find((c) => c.name === name);

/** Every child with this name. */
export const getChildren = (
  node: XmlNode | undefined,
  name: string,
): XmlNode[] => node?.children.filter((c) => c.name === name) ?? [];
