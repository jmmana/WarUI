/** Adopts the structural sheet without creating style tags unless forced. */
export function getTransferAdoptStyles(
  root: { adoptedStyleSheets?: CSSStyleSheet[]; append?(n: Node): void },
  cssText: string,
  options: { nonce?: string; doc?: Document } = {},
): 'adopted' | 'tag' {
  const Sheet = (
    globalThis as unknown as { CSSStyleSheet?: new () => CSSStyleSheet }
  ).CSSStyleSheet;
  if (Sheet && root.adoptedStyleSheets) {
    const sheet = new Sheet();
    if ('replaceSync' in sheet) {
      sheet.replaceSync(cssText);
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
      return 'adopted';
    }
  }
  const doc = options.doc ?? document;
  const tag = doc.createElement('style');
  if (options.nonce) tag.setAttribute('nonce', options.nonce);
  tag.textContent = cssText;
  root.append?.(tag);
  return 'tag';
}
