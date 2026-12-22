import type { WarStack } from './war-stack.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { resolveLocale, detectDirection, resolveDirection } from '@warlockcode/warui-core/i18n/locale';
import { closestAttribute } from '../../base/locale-watch.js';
import { type WarStackStrings, resolveStackStrings, formatStackCount, stackCountText } from './stack-i18n.js';
import { enumOr } from '../../base/variants.js';
import { ROLES } from './stack-shared.js';
import { devWarn } from '../../base/dev-warn.js';
import type { Roving } from './stack-types.js';
import { WarStackBaseTheme } from './stack-base-theme.js';

/** Locale, direction, strings and accessibility of the stack. */
export abstract class WarStackBaseLocale extends WarStackBaseTheme {
  get resolvedLocale(): string {
    const config = WarUIConfig.get();
    return resolveLocale(this.locale, this.i18n?.locale, [
      config.locale ?? '',
      closestAttribute(this, 'lang') ?? '',
    ]);
  }
  /** Writing direction the stack follows: `ltr` or `rtl`. `dir="auto"` reads the first strong letter of the text, then the locale script. */
  get resolvedDirection(): 'ltr' | 'rtl' {
    const value = closestAttribute(this, 'dir', (text) =>
      ['ltr', 'rtl', 'auto'].includes(text.toLowerCase()),
    )?.toLowerCase();
    if (value === 'ltr' || value === 'rtl') return value;
    if (value === 'auto')
      return (
        detectDirection(this.textContent ?? '') ??
        resolveDirection(this.resolvedLocale, 'auto')
      );
    return 'ltr';
  }
  /** Built-in strings of the resolved locale with the global and own `i18n` overrides on top. */
  getStrings(): WarStackStrings {
    return resolveStackStrings(
      this.resolvedLocale,
      WarUIConfig.get().i18n,
      this.i18n,
    );
  }
  /** `count` (default: the item count) formatted with `Intl.NumberFormat` for the resolved locale. */
  getFormattedCount(count: number = this.getItemCount()): string {
    return formatStackCount(count, this.resolvedLocale);
  }
  /** Localized count text (`1,200 items`), or the empty text for zero. */
  getCountText(count: number = this.getItemCount()): string {
    return stackCountText(count, this.resolvedLocale, this.getStrings());
  }
  /** Role and accessible name applied to the inner container. @exception default-path */
  getAccessibility(): { role: string | undefined; label: string | undefined } {
    const role = enumOr(
      String(this.ariaRole ?? '')
        .trim()
        .toLowerCase(),
      ROLES,
      undefined,
    );
    if (!role) return { role: undefined, label: undefined };
    let label = (this.ariaLabel ?? '').trim();
    if (!label && this.ariaLabelledby) {
      const root = this.getRootNode() as Document | ShadowRoot;
      label = this.ariaLabelledby
        .split(/\s+/)
        .map((id) => root.getElementById?.(id)?.textContent?.trim() ?? '')
        .filter(Boolean)
        .join(' ');
    }
    if (!label) label = this.getStrings().groupLabel.trim();
    if (!label) {
      devWarn('war-stack', `aria-role="${role}" needs an aria-label.`);
      return { role: role === 'region' ? undefined : role, label: undefined };
    }
    return { role, label };
  }
  private readonly onKeydown = (event: KeyboardEvent): void => {
    this.feature<Roving>('roving')?.handleKeydown(this as unknown as WarStack, event);
  };
}
