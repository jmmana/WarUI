/**
 * Accessibility layer of war-tree-grid (A11): treegrid semantics, keyboard
 * navigation modes, type-ahead, focus recovery, live announcements, lazy
 * loading feedback, shortcuts help, theming and motion preferences, RTL and
 * localized strings, and a conformance audit.
 */
import type { PropertyDeclarations } from 'lit';
import type {
  TreeAuditResult,
  TreeAuditViolation,
  AuditReport,
  TreeAuditCriterion,
} from './tree-a11y-types.js';
import {
  auditViolation,
  auditTreegrid,
  auditCriteria,
} from './tree-a11y-audit.js';
import { TreeA11yMotion } from './tree-a11y-motion.js';

export class TreeA11y extends TreeA11yMotion {
  static properties: PropertyDeclarations = {
    ariaLabelledBy: { attribute: 'labelled-by' },
    ariaDescribedBy: { attribute: 'described-by' },
    rowHeaderColumn: { attribute: 'row-header-column' },
    a11yDebugOverlay: { attribute: 'a11y-debug-overlay', type: Boolean },
    childrenCountProvider: { attribute: false },
    a11yFilterMode: { attribute: 'a11y-filter-mode' },
    navigationMode: { attribute: 'navigation-mode' },
    expandOnRightArrow: { attribute: false },
    collapseOnLeftArrow: { attribute: false },
    wrapNavigation: { attribute: 'wrap-navigation', type: Boolean },
    initialFocusTarget: { attribute: 'initial-focus-target' },
    rowAccessibleName: { attribute: false },
    typeahead: { attribute: false },
    typeaheadTimeout: { attribute: 'typeahead-timeout', type: Number },
    typeaheadColumn: { attribute: 'typeahead-column' },
    typeaheadMatcher: { attribute: false },
    focusRecoveryStrategy: { attribute: false },
    preserveFocusOnRefresh: { attribute: false },
    enterInteractionKeys: { attribute: false },
    exitInteractionKeys: { attribute: false },
    announcements: { attribute: false },
    announcementMessages: { attribute: false },
    a11yMessages: { attribute: false },
    announcementDebounce: { attribute: 'announcement-debounce', type: Number },
    announcementVerbosity: { attribute: 'announcement-verbosity' },
    onAnnounce: { attribute: false },
    locale: { attribute: 'locale' },
    motion: { attribute: 'motion' },
    animationDuration: { attribute: 'animation-duration', type: Number },
    scrollBehavior: { attribute: 'scroll-behavior' },
    theme: { attribute: 'theme', reflect: true },
    forcedColorsAdjust: { attribute: 'forced-colors-adjust' },
    highContrastTokens: { attribute: false },
    keyBindings: { attribute: false },
    helpDialog: { attribute: false },
    helpDialogKey: { attribute: 'help-dialog-key' },
    minTargetSize: { attribute: 'min-target-size', type: Number },
    scrollPadding: { attribute: 'scroll-padding', type: Number },
    focusVisibleOnly: { attribute: false },
    auditProfiles: { attribute: false },
  };

  // -------------------------------------------------------------- the audit

  runA11yAudit(
    options: { profile?: string; maxRows?: number; timeoutMs?: number } = {},
  ): TreeAuditResult {
    const violations: TreeAuditViolation[] = [];
    const bad: AuditReport = (el, criterion, message) =>
      violations.push(auditViolation(el, criterion, message));
    const grid = this.grid.shadowRoot!.querySelector('[role=treegrid]');
    if (!grid) {
      violations.push({
        criterion: '4.1.2',
        selector: ':host',
        message: 'no role=treegrid element',
        attribution: 'core',
      });
    } else {
      this.sampled = auditTreegrid(grid, options.maxRows ?? 500, bad);
    }
    const profile = options.profile
      ? this.g.auditProfiles?.[options.profile]
      : undefined;
    const result = this.auditResult(
      auditCriteria(violations, profile),
      violations,
    );
    this.lastAudit = result;
    this.fire('a11y-audit-result', result);
    return result;
  }

  /** Assembles the audit result record from the criteria and violations. */
  private auditResult(
    criteria: TreeAuditCriterion[],
    violations: TreeAuditViolation[],
  ): TreeAuditResult {
    return {
      version: 1,
      date: new Date(this.grid.platform.currentTime).toISOString(),
      component: 'war-tree-grid',
      browser:
        typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown',
      configuration: {
        navigationMode: this.g.navigationMode ?? 'default',
        selectionMode: this.grid.selectionMode ?? 'none',
        theme: this.g.theme ?? 'default',
        locale: this.lang,
        rows: this.rows().length,
      },
      criteria,
      violations,
      sampled: this.sampled,
      timedOut: false,
      passed: violations.length === 0,
    };
  }

  exportA11yReport(format: 'json' | 'csv' | 'markdown' = 'json'): string {
    const r = this.lastAudit ?? this.runA11yAudit();
    if (format === 'json') return JSON.stringify(r, null, 2);
    if (format === 'csv')
      return [
        'criterion,title,level,coverage,status',
        ...r.criteria.map(
          (c) => `${c.id},"${c.title}",${c.level},${c.coverage},${c.status}`,
        ),
      ].join('\n');
    return [
      `# Accessibility report`,
      ``,
      `Component: ${r.component} | Date: ${r.date} | Browser: ${r.browser}`,
      `Configuration: \`${JSON.stringify(r.configuration)}\``,
      r.sampled ? `Rows were sampled.` : ``,
      ``,
      `| Criterion | Title | Level | Coverage | Status |`,
      `| --- | --- | --- | --- | --- |`,
      ...r.criteria.map(
        (c) =>
          `| ${c.id} | ${c.title} | ${c.level} | ${c.coverage} | ${c.status} |`,
      ),
      ``,
      ...(r.violations.length
        ? [
            `## Violations`,
            ...r.violations.map(
              (v) =>
                `- ${v.criterion} \`${v.selector}\` ${v.message} (${v.attribution})`,
            ),
          ]
        : [`No violations.`]),
    ].join('\n');
  }
}

export type {
  TreeNavigationMode,
  TreeFocusStrategy,
  TreeA11yProps,
  TreeAuditCriterion,
  TreeAuditViolation,
  TreeAuditResult,
  TreeFormatOptions,
} from './tree-a11y-types.js';

export { TREE_A11Y_MESSAGES } from './tree-a11y-labels.js';

export { treeFormat, treeContrastRatio } from './tree-a11y-format.js';
