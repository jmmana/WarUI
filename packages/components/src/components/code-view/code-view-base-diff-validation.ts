import { getExplainStatement } from './code-view-chrome.js';
import {
  applyFormatDiff,
  applyNextChange,
  applyPreviousChange,
} from './code-view-diff.js';
import { applyOccurrenceHighlight } from './code-view-events.js';
import { getCodeViewHost } from './code-view-host.js';
import { focusLine } from './code-view-lines.js';
import { getWhitespace, renderText } from './code-view-segments.js';
import { getBrackets } from './code-view-tokens.js';
import type { TokenOverlay } from './code-view-types.js';
import { handleValidationNow } from './code-view-validation.js';
import { getEngine } from './code-view-engine.js';
import type { TemplateResult } from 'lit';
import { CodeViewFindNavigationBase } from './code-view-base-find-navigation.js';

/** Exposes the format diff, validation, bracket, embedded language and rendering helpers of the code view. */
export class CodeViewDiffValidationBase extends CodeViewFindNavigationBase {
  /** Shows the original against the formatted text with a token check; false when SQL formatting is not available. */
  showFormatDiff(): boolean {
    return applyFormatDiff(getCodeViewHost(this));
  }

  /** Whether the last format diff changed only spacing and letter case; `null` outside the format diff. */
  get formatDiffTokensUnchanged(): boolean | null {
    const host = getCodeViewHost(this);
    return host.fmtDiffInfo ? host.fmtDiffInfo.unchanged : null;
  }

  /** Counts of added and removed lines when a comparison is shown. */
  get diffSummary(): { added: number; removed: number } | null {
    const host = getCodeViewHost(this);
    if (!host.diffRows) return null;
    return {
      added: host.diffRows.filter((r) => r.kind === 'added').length,
      removed: host.diffRows.filter((r) => r.kind === 'removed').length,
    };
  }

  /** 1-based index of the change last visited, 0 before any navigation. */
  get currentChange(): number {
    const host = getCodeViewHost(this);
    return host.hunkAt + 1;
  }

  /** Moves to the next change (wraps); expands a collapsed run that hides it. */
  nextChange(): boolean {
    return applyNextChange(getCodeViewHost(this));
  }

  previousChange(): boolean {
    return applyPreviousChange(getCodeViewHost(this));
  }

  /** Runs the built-in checks and the validator hook now instead of after the delay. */
  validateNow(): Promise<void> {
    return handleValidationNow(getCodeViewHost(this));
  }

  /** Pairs brackets across the whole text; strings and comments are not punctuation tokens, so they are ignored (CODEV-A03-F15). */
  private getBracketPairs(): Map<
    string,
    { depth: number; invalid: boolean; id: number }
  > {
    return getBrackets(getCodeViewHost(this));
  }

  private getEmbeddedOverlays(): TokenOverlay[] {
    const key = `${getCodeViewHost(this)._rev}|${getCodeViewHost(this).langDef.id}|${getCodeViewHost(this).visible.length}|${getCodeViewHost(this).embeddedSql}|${getCodeViewHost(this).dialect}`;
    const engine = getEngine(this);
    if (engine && key !== getCodeViewHost(this).embKey) {
      getCodeViewHost(this).embKey = key;
      try {
        const host = getCodeViewHost(this).langDef.id;
        getCodeViewHost(this).embCache = [
          ...(getCodeViewHost(this).embeddedLanguages?.length
            ? engine.embeddedOverlays(
                getCodeViewHost(this).visible,
                { language: host, dialect: getCodeViewHost(this).dialect },
                getCodeViewHost(this).embeddedLanguages,
              )
            : []),
          ...(getCodeViewHost(this).embeddedSql &&
          (host === 'csharp' || host === 'python')
            ? engine.embeddedSqlOverlays(
                getCodeViewHost(this).visible,
                host,
                getCodeViewHost(this).dialect
                  ? { dialect: getCodeViewHost(this).dialect }
                  : {},
              )
            : []),
        ];
      } catch (error) {
        getCodeViewHost(this).embCache = [];
        this.emit('code-view-render-error', { source: 'embedded', error });
      }
    }
    return getCodeViewHost(this).embCache;
  }

  /** Wraps spaces and tabs in spans drawn by CSS; the characters themselves stay in the text (CODEV-A01-F14). */
  private getWhitespaceMarks(
    value: string,
  ): (string | TemplateResult)[] | string {
    return getWhitespace(getCodeViewHost(this), value);
  }

  private renderTextParts(value: string): (string | TemplateResult)[] | string {
    return renderText(getCodeViewHost(this), value);
  }

  /** Moves focus to a shown line (1-based); the position survives a change of reading mode. */
  focusLine(n: number): boolean {
    return focusLine(getCodeViewHost(this), n);
  }

  /** Highlights every occurrence of an identifier (by name); `null` clears it (CODEV-A22-F09). */
  highlightOccurrences(name: string | null): number {
    return applyOccurrenceHighlight(getCodeViewHost(this), name);
  }

  /** Statement-level explain hook (CODEV-A22-F06): asks the host to explain one statement. */
  explainStatement(index = 0): boolean {
    return getExplainStatement(getCodeViewHost(this), index);
  }

  private get collapsible(): boolean {
    const host = getCodeViewHost(this);
    return host.collapseAfter > 0 && host.rawLines.length > host.collapseAfter;
  }
}
