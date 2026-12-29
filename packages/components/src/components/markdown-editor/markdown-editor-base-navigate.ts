/** The outline, line and footnote methods: names at once, running through a feature. */
import { loadFeature } from '../../base/features.js';
import type * as Navigate from './features/navigate.js';
import { MarkdownEditorFindBase } from './markdown-editor-base-find.js';
import type { MarkdownEditorHost } from './markdown-editor-host.js';

/** Navigation of the markdown editor. */
export class MarkdownEditorNavigateBase extends MarkdownEditorFindBase {
  static override properties = {
    ...MarkdownEditorFindBase.properties,
    showOutline: { type: Boolean, attribute: 'show-outline' },
  };

  /** Shows the outline of the headings above the panes. */
  declare showOutline: boolean;

  constructor() {
    super();
    this.showOutline = false;
  }

  /** Loads navigation and runs one of its functions; `fallback` when it cannot load. */
  private async handleNavigateCall<T>(
    fallback: T,
    name: keyof typeof Navigate,
    ...args: unknown[]
  ): Promise<T> {
    const api = await loadFeature<typeof Navigate>(this, 'navigate');
    return api
      ? (api[name] as (...all: unknown[]) => T)(this, ...args)
      : fallback;
  }

  /** How many lines the markdown has. */
  getLineCount(): number {
    return (this as unknown as MarkdownEditorHost).text.split('\n').length;
  }

  /** The `slug` of the heading the reader is under; empty until navigation has loaded. */
  get activeHeadingId(): string {
    const api = this.feature<typeof Navigate>('navigate');
    if (api)
      return api.getActiveHeadingId(this as unknown as MarkdownEditorHost);
    void loadFeature(this, 'navigate');
    return '';
  }

  /** Puts the caret at a line and column, counted from 1, and brings it into view. */
  async goToLine(line: number, column?: number): Promise<void> {
    await this.handleNavigateCall(undefined, 'applyGoToLine', line, column);
  }

  /** Opens the go to line bar. */
  async openGoToLine(): Promise<void> {
    await this.handleNavigateCall(undefined, 'openGoToLine');
  }

  /** Jumps to a heading by its `slug`; resolves with whether it exists. */
  async scrollToHeading(id: string): Promise<boolean> {
    return this.handleNavigateCall(false, 'applyHeadingScroll', id);
  }

  /** Writes a list of links to the headings at the caret. */
  async insertTableOfContents(): Promise<boolean> {
    return this.handleNavigateCall(false, 'applyTableOfContents');
  }

  /** Moves to the definition of a footnote, by default the one at the caret. */
  async goToFootnoteDefinition(label?: string): Promise<boolean> {
    return this.handleNavigateCall(
      false,
      'applyFootnoteJump',
      'definition',
      label,
    );
  }

  /** Moves to the next reference of a footnote, by default the one at the caret. */
  async goToFootnoteReference(label?: string): Promise<boolean> {
    return this.handleNavigateCall(
      false,
      'applyFootnoteJump',
      'reference',
      label,
    );
  }

  /** From a footnote reference to its definition, or back; what the F12 key does. */
  async jumpFootnote(): Promise<boolean> {
    return this.handleNavigateCall(false, 'applyFootnoteJump', 'other');
  }
}
