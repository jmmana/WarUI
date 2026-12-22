import { formatMessage, pseudoLocalize, type WarComboBoxMessages } from './combo-messages.js';
import { field, text } from './combo-box-values.js';
import { ComboBoxSelectionProperties } from './combo-box-base-selection-properties.js';

/** Built-in texts, configuration warnings, styles and announcements. */
export abstract class ComboBoxMessageMethods extends ComboBoxSelectionProperties {
  protected readonly warnedClassNames = new Set<string>();

  protected readonly warned = new Set<string>();

  protected spoken = '';

  protected spokenTimer: ReturnType<typeof setTimeout> | undefined;

  /** A built-in text in the current locale. */
  t(
    key: keyof WarComboBoxMessages,
    params: Record<string, unknown> = {},
  ): string {
    const { text: message, found } = formatMessage(
      key,
      params,
      this.locale,
      this.messages,
      this.catalog,
    );
    if (this.locale && this.catalog && !found && !this.locale.startsWith('en'))
      this.warnOnce('missing-message', `No "${key}" for ${this.locale}.`);
    return this.pseudo ? pseudoLocalize(message) : message;
  }

  protected warnOnce(code: string, message: string): void {
    const id = `${code}:${message}`;
    if (
      !this.devWarnings ||
      this.warned.has(id) ||
      this.suppressWarnings.split(' ').includes(code)
    )
      return;
    this.warned.add(id);
    console.warn(`[war-combo-box] ${code}: ${message}`);
    queueMicrotask(() => this.emit('warning', { code, message }));
  }

  protected checkConfig(): void {
    if (!this.devWarnings) return;
    if (!this.label && !this.getAttribute('aria-label'))
      this.warnOnce('no-label', 'The field has no accessible name.');
    if (!this.multiple && (this.maxSelected || this.checkboxes))
      this.warnOnce(
        'multiple-only',
        'max-selected and checkboxes need multiple.',
      );
    if (this.value && this.defaultValue && !this.hasUpdated)
      this.warnOnce('two-values', 'value wins over default-value.');
    for (const combo of Object.keys(this.keyBindings ?? {}))
      if (['enter', 'escape', 'arrowdown', 'arrowup', 'tab'].includes(combo))
        this.warnOnce('key-conflict', `${combo} replaces a built-in key.`);
  }

  protected override get clearLabel(): string {
    return this.t('clear');
  }

  protected override renderClearIcon(): unknown {
    return this.clearIcon;
  }

  /** The locale for Intl APIs; an invalid tag falls back to the default locale instead of throwing. */
  protected intlLocale(): string | undefined {
    if (!this.locale) return undefined;
    try {
      return Intl.getCanonicalLocales(this.locale)[0];
    } catch {
      return undefined;
    }
  }

  protected injectStyles(): void {
    const root = this.renderRoot as ShadowRoot;
    if (this.styleInjection === 'adopted' || !root.adoptedStyleSheets) return;
    const sheets = [...root.adoptedStyleSheets];
    root.adoptedStyleSheets = [];
    if (this.styleInjection === 'nonce-style-element') {
      const style = this.ownerDocument.createElement('style');
      if (this.nonce) style.nonce = this.nonce;
      style.textContent = sheets
        .flatMap((s) => [...s.cssRules].map((r) => r.cssText))
        .join('\n');
      root.prepend(style);
    }
  }

  /** What a strict Content Security Policy cares about, for the docs panel and tests. */
  cspReport(): {
    adoptedSheets: number;
    styleElements: number;
    nonceStyleElements: number;
  } {
    const root = this.renderRoot as ShadowRoot | undefined;
    if (!root)
      return { adoptedSheets: 0, styleElements: 0, nonceStyleElements: 0 };
    const styles = [...root.querySelectorAll('style')];
    return {
      adoptedSheets: root.adoptedStyleSheets?.length ?? 0,
      styleElements: styles.length,
      nonceStyleElements: styles.filter(
        (s) => s.nonce || s.hasAttribute('nonce'),
      ).length,
    };
  }

  protected say(text: string): void {
    this.spoken = text;
    this.announcement = text;
    this.requestUpdate();
    clearTimeout(this.spokenTimer);
    this.spokenTimer = setTimeout(() => (this.spoken = ''), 1000);
  }
}
