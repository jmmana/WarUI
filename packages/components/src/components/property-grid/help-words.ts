/** What a screen reader gets of a drawn help text: words, without markup. */

/** Elements whose content does not run into its neighbour's. */
const BLOCK =
  /^(?:address|article|blockquote|br|caption|dd|details|div|dl|dt|figure|h[1-6]|hr|li|ol|p|pre|section|summary|table|tbody|td|th|thead|tr|ul)$/;

function getRawWords(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
  if (node.nodeType === Node.COMMENT_NODE) return '';
  const element = node instanceof Element ? node : undefined;
  if (element?.getAttribute('aria-hidden') === 'true') return '';
  if (element?.localName === 'img')
    return ` ${element.getAttribute('alt') ?? ''} `;
  const inside = [...node.childNodes].map(getRawWords).join('');
  return element && BLOCK.test(element.localName) ? ` ${inside} ` : inside;
}

/** The words of the nodes, blocks kept apart and decoration left out. */
export const getWords = (nodes: readonly Node[]): string =>
  nodes.map(getRawWords).join(' ').replace(/\s+/g, ' ').trim();
