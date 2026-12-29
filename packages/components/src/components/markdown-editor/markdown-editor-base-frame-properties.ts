/** Declares the opt-in layout, sizing and fullscreen properties of the markdown editor. */
import type { PropertyDeclarations } from 'lit';
import { MarkdownEditorNavigateBase } from './markdown-editor-base-navigate.js';

/** An attribute that is on unless it says `false`, and unset when absent. */
const flag = {
  fromAttribute: (value: string | null): boolean | undefined =>
    value === null ? undefined : value !== 'false',
};

/** Layout of the markdown editor. */
export class MarkdownEditorFrameBase extends MarkdownEditorNavigateBase {
  static override properties: PropertyDeclarations = {
    ...MarkdownEditorNavigateBase.properties,
    viewButtons: { attribute: 'view-buttons' },
    layoutShortcuts: { type: Boolean, attribute: 'layout-shortcuts' },
    resizableSplit: { attribute: 'resizable-split', converter: flag },
    minSplitRatio: { type: Number, attribute: 'min-split-ratio' },
    maxSplitRatio: { type: Number, attribute: 'max-split-ratio' },
    autoResize: { type: Boolean, attribute: 'auto-resize' },
    height: {},
    minHeight: { attribute: 'min-height' },
    maxHeight: { attribute: 'max-height' },
    resizableHeight: { attribute: 'resizable-height', converter: flag },
    fullscreen: { type: Boolean, reflect: true },
    stickyToolbar: { type: Boolean, attribute: 'sticky-toolbar' },
    stickyOffset: { attribute: 'sticky-offset' },
    mobileBreakpoint: { type: Number, attribute: 'mobile-breakpoint' },
    responsiveMode: { attribute: 'responsive-mode' },
    maxContentWidth: { attribute: 'max-content-width' },
    wordWrap: { attribute: 'word-wrap', converter: flag },
    outlinePosition: { attribute: 'outline-position' },
    showStatusBar: { attribute: 'show-status-bar', converter: flag },
    showCursorPosition: { attribute: 'show-cursor-position', converter: flag },
    mobileToolbar: { attribute: 'mobile-toolbar' },
    keyboardInset: { type: Number, attribute: 'keyboard-inset' },
  };

  /** Buttons to show: `split edit preview tabbed fullscreen outline preview-pane`. */
  declare viewButtons: string | undefined;
  /** Turns on Mod+Shift+F (fullscreen) and Mod+Shift+O (outline). */
  declare layoutShortcuts: boolean;
  /** Lowest split ratio while `resizableSplit` is set. */
  declare minSplitRatio: number | undefined;
  /** Highest split ratio while `resizableSplit` is set. */
  declare maxSplitRatio: number | undefined;
  /** Grows the editor with its text, between `minHeight` and `maxHeight`. */
  declare autoResize: boolean;
  /** Fixed height, as a CSS length. */
  declare height: string | undefined;
  /** Lowest height, as a CSS length. */
  declare minHeight: string | undefined;
  /** Highest height, as a CSS length or `none`. */
  declare maxHeight: string | undefined;
  /** Shows the bottom grip that changes the height. */
  declare resizableHeight: boolean | undefined;
  /** Fills the viewport. */
  declare fullscreen: boolean;
  /** Keeps the toolbar in view while the page scrolls. */
  declare stickyToolbar: boolean;
  /** Distance of the stuck toolbar from the top, as a CSS length. */
  declare stickyOffset: string | undefined;
  /** Width under which a split editor adapts. */
  declare mobileBreakpoint: number | undefined;
  /** How a narrow split editor adapts. */
  declare responsiveMode: 'auto' | 'stack' | 'none' | undefined;
  /** Widest line of source and preview, such as `72ch`. */
  declare maxContentWidth: string | undefined;
  /** Side of the docked outline. */
  declare outlinePosition: 'start' | 'end' | undefined;
  /** Shows the status bar with line, column and counts. */
  declare showStatusBar: boolean | undefined;
  /** Shows line and column in the status bar. */
  declare showCursorPosition: boolean | undefined;
  /** Shows the touch formatting bar: `auto` (touch screens), `bottom` or `top`. */
  declare mobileToolbar: 'auto' | 'bottom' | 'top' | undefined;
  /** Height of an on-screen keyboard the page measures itself. */
  declare keyboardInset: number | undefined;

  private isSplitChoice?: boolean;

  constructor() {
    super();
    this.layoutShortcuts = false;
    this.autoResize = false;
    this.fullscreen = false;
    this.stickyToolbar = false;
  }

  /** Lets the divider resize, double-click and Home reset it to 50/50. */
  get resizableSplit(): boolean | undefined {
    return this.isSplitChoice;
  }
  set resizableSplit(value: boolean | undefined) {
    this.isSplitChoice = value;
    if (value !== undefined) this.resizable = value;
  }

  /** Soft line wrapping; the same switch as `lineWrapping`. */
  get wordWrap(): boolean {
    return this.lineWrapping;
  }
  set wordWrap(value: boolean | undefined) {
    if (value !== undefined) this.lineWrapping = value;
  }

  /** Enters or leaves fullscreen. */
  toggleFullscreen(force?: boolean): boolean {
    this.fullscreen = force ?? !this.fullscreen;
    return this.fullscreen;
  }

  /** Opens or collapses the outline. */
  toggleOutline(force?: boolean): boolean {
    const isOpen = force ?? !this.showOutline;
    if (isOpen !== this.showOutline) {
      this.showOutline = isOpen;
      this.emit('outline-toggle', { open: isOpen });
    }
    return isOpen;
  }

  /** Shows or hides the preview pane: split with it, source without. */
  togglePreview(): boolean {
    const editor = this as unknown as {
      currentMode: string;
      setMode(mode: string): boolean;
    };
    editor.setMode(editor.currentMode === 'source' ? 'split' : 'edit');
    return editor.currentMode !== 'source';
  }
}
