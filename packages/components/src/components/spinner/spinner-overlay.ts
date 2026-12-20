/** Manages busy/disabled state, width preservation, and click suppression on a target button. */
export class ButtonScope {
  private button: HTMLElement | undefined;
  private capturedWidth = 0;
  private prevBusy: string | null = null;
  private prevDisabled: string | null = null;
  private prevMinInlineSize = '';
  private prevInlineSize = '';
  private hiddenElements: { element: HTMLElement; prevHidden: HTMLElement['hidden'] }[] = [];
  private hiddenTexts: { node: Text; prevValue: string }[] = [];

  get target(): HTMLElement | undefined {
    return this.button;
  }

  capture(button: HTMLElement): number {
    if (this.button === button && this.capturedWidth > 0)
      return this.capturedWidth;
    const rectWidth = button.getBoundingClientRect?.().width ?? 0;
    const width = rectWidth > 0 ? rectWidth : button.offsetWidth;
    if (width > 0) this.capturedWidth = width;
    return width;
  }

  apply(
    button: HTMLElement,
    options: {
      preserveWidth: boolean;
      lockInlineSize: boolean;
      width?: number;
      hideSiblings: boolean;
      owner: Element;
    },
  ): void {
    if (this.button !== button) {
      this.release();
      this.button = button;
      this.prevBusy = button.getAttribute('aria-busy');
      this.prevDisabled = button.getAttribute('aria-disabled');
      this.prevMinInlineSize = button.style.minInlineSize;
      this.prevInlineSize = button.style.inlineSize;
      if (options.width && options.width > 0) this.capturedWidth = options.width;
      else this.capture(button);
      button.addEventListener('click', this.blockClick, true);
      button.addEventListener('keydown', this.blockKeydown, true);
    }
    button.setAttribute('aria-busy', 'true');
    button.setAttribute('aria-disabled', 'true');
    const width = this.capturedWidth;
    if (options.preserveWidth && width > 0) {
      button.style.minInlineSize = `${width}px`;
      button.style.inlineSize = options.lockInlineSize
        ? `${width}px`
        : this.prevInlineSize;
    } else {
      button.style.minInlineSize = this.prevMinInlineSize;
      button.style.inlineSize = this.prevInlineSize;
    }
    this.restoreSiblings();
    if (options.hideSiblings && button !== options.owner) {
      for (const node of Array.from(button.childNodes)) {
        if (node === options.owner) continue;
        if (node.nodeType === 1) {
          const el = node as HTMLElement;
          this.hiddenElements.push({ element: el, prevHidden: el.hidden });
          el.hidden = true;
        } else if (node.nodeType === 3 && (node.nodeValue ?? '').trim() !== '') {
          const text = node as Text;
          this.hiddenTexts.push({ node: text, prevValue: text.nodeValue ?? '' });
          text.nodeValue = '';
        }
      }
    }
  }

  release(): void {
    if (!this.button) return;
    const button = this.button;
    this.button = undefined;
    this.capturedWidth = 0;
    button.removeEventListener('click', this.blockClick, true);
    button.removeEventListener('keydown', this.blockKeydown, true);
    if (this.prevBusy === null) button.removeAttribute('aria-busy');
    else button.setAttribute('aria-busy', this.prevBusy);
    if (this.prevDisabled === null) button.removeAttribute('aria-disabled');
    else button.setAttribute('aria-disabled', this.prevDisabled);
    button.style.minInlineSize = this.prevMinInlineSize;
    button.style.inlineSize = this.prevInlineSize;
    this.restoreSiblings();
  }

  private restoreSiblings(): void {
    for (const { element, prevHidden } of this.hiddenElements)
      element.hidden = prevHidden;
    this.hiddenElements = [];
    for (const { node, prevValue } of this.hiddenTexts)
      node.nodeValue = prevValue;
    this.hiddenTexts = [];
  }

  private readonly blockClick = (event: MouseEvent): void => {
    event.preventDefault();
    event.stopImmediatePropagation();
  };

  private readonly blockKeydown = (event: KeyboardEvent): void => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    event.stopImmediatePropagation();
  };
}

export * from './spinner-overlay-anchor.js';
export * from './spinner-overlay-gate.js';
export * from './spinner-overlay-inert.js';
