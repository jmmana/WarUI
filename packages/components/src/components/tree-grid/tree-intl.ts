/**
 * Internationalization, RTL and theming layer of war-tree-grid (A12):
 * message bundles, runtime locale switching, locale-aware formatting and
 * collation, theme tokens, icons, parts, templates and headless mode.
 */
import type { PropertyDeclarations, PropertyValues } from 'lit';
import { TreeIntlTheme } from './tree-intl-theme.js';

export class TreeIntl extends TreeIntlTheme {
  static properties: PropertyDeclarations = {
    messages: { attribute: false },
    localeText: { attribute: false },
    messageFallback: { attribute: false },
    onMissingMessage: { attribute: false },
    onLocaleChange: { attribute: false },
    timeZone: { attribute: 'time-zone' },
    calendar: {},
    onDirectionChange: { attribute: false },
    unstyled: { attribute: 'unstyled', type: Boolean, reflect: true },
    structuralStyles: { attribute: false },
    classNames: { attribute: false },
    levelTokens: { attribute: false },
    getRowTokens: { attribute: false },
    levelTint: { attribute: 'level-tint', type: Number },
    rowClass: { attribute: false },
    emptyTemplate: { attribute: false },
    loadingTemplate: { attribute: false },
    templateMemo: { attribute: false },
    icons: { attribute: false },
    iconRenderer: { attribute: false },
    forcedColorsPreview: { attribute: 'forced-colors-preview', type: Boolean },
    autoDensity: { attribute: 'auto-density', type: Boolean },
    onDensityChange: { attribute: false },
    colorScheme: { attribute: 'color-scheme' },
    onThemeChange: { attribute: false },
    themeTokens: { attribute: false },
    bidiIsolation: { attribute: 'bidi-isolation', type: Boolean },
    maxIndentLevel: { attribute: 'max-indent-level', type: Number },
    mirrorToggleIcons: { attribute: false },
    pluralRules: { attribute: false },
    messageArgs: { attribute: false },
  };

  /** Reports a locale change once, with the previous and next locale. */
  sync(changed: PropertyValues): void {
    if (changed.has('themeTokens')) this.applyTokens();
    if (changed.has('unstyled') || changed.has('structuralStyles'))
      this.applySheets();
    if (changed.has('forcedColorsPreview'))
      this.grid.toggleAttribute(
        'data-forced-preview',
        !!this.g.forcedColorsPreview,
      );
    if (changed.has('density') || changed.has('autoDensity'))
      this.beginDensity(changed.get('density') as string | undefined);
    if (changed.has('theme') || changed.has('colorScheme')) this.applyScheme();
    const next = this.locale;
    if (this.lastLocale === undefined) this.lastLocale = next;
    if (!changed.has('locale') || next === this.lastLocale) return;
    const detail = { previous: this.lastLocale, next };
    this.lastLocale = next;
    this.g.onLocaleChange?.(detail);
    (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit('locale-change', detail, { cancelable: false });
  }

  /** The effective direction, checked after each render. */
  afterUpdate(): void {
    const next: 'ltr' | 'rtl' = this.grid.colsUi.rtl ? 'rtl' : 'ltr';
    const el = this.scroller();
    if (this.lastDirection === undefined) this.lastDirection = next;
    else if (next !== this.lastDirection) {
      const detail = { previous: this.lastDirection, next };
      this.lastDirection = next;
      if (el && this.keepScroll !== undefined)
        el.scrollLeft = next === 'rtl' ? -this.keepScroll : this.keepScroll;
      this.g.onDirectionChange?.(detail);
      (
        this.grid as unknown as {
          emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
        }
      ).emit('direction-change', detail, { cancelable: false });
    }
    this.keepScroll = this.logicalScroll();
    this.finishDensity();
    if (this.g.classNames || this.appliedClassNames) this.applyClassNames();
    this.appliedClassNames = !!this.g.classNames;
    if (this.g.unstyled && !this.sheets) this.applySheets();
  }
}

export { TREE_MESSAGES, TREE_ICONS, TREE_PARTS } from './tree-intl-messages.js';

export type { TreeTemplateContext, TreeIconContext, TreeIconSource, TreeMessageBundle, TreeMessages, TreeIntlProps } from './tree-intl-types.js';

export type { TreeNumberFormat } from './tree-number-format.js';

export { treeFormatNumber, treeParseNumber } from './tree-number-format.js';

export type { TreeDateFormat } from './tree-date-format.js';

export { treeToDate, treeFormatDate, treeDateOrder, treeParseLocaleDate } from './tree-date-format.js';

export { treeLocaleDirection } from './tree-locale-direction.js';
