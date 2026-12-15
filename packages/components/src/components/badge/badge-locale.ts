import { Messages, type MessageValues } from '@warlockcode/warui-core';
import { formatNumber } from '@warlockcode/warui-core/i18n/formatters';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { type ControllerHost } from '../../controllers/focus-utils.js';
import { pseudoText, withNumbering } from '../collapse/collapse-locale.js';

export {
  abbreviateLabel,
  arrowMove,
  formatMeasure,
  formatWhen,
  labelDirection,
  parseDate,
  pseudoText,
  scriptLineHeight,
  validLocale,
  withNumbering,
} from '../collapse/collapse-locale.js';

export const BADGE_PSEUDO = ['off', 'expand', 'mirror', 'full'] as const;
export const BADGE_WRITING_MODES = [
  'horizontal-tb',
  'vertical-rl',
  'vertical-lr',
  'sideways-rl',
  'sideways-lr',
] as const;
export const BADGE_BIDI = ['auto', 'ltr', 'rtl'] as const;

export type WarBadgePseudo = (typeof BADGE_PSEUDO)[number];
export type WarBadgeWritingMode = (typeof BADGE_WRITING_MODES)[number];
export type WarBadgeBidi = (typeof BADGE_BIDI)[number];

/** Detail of `war-locale-change`. */
export interface WarBadgeLocaleChangeDetail {
  locale: string;
  previous: string;
  direction: 'ltr' | 'rtl';
}

/** Maps ASCII digits to the digits of a numbering system; other characters stay. */
export function localizeDigits(
  text: string,
  locale: string,
  system: string,
): string {
  if (!system) return text;
  const locale2 = withNumbering(locale, system);
  const digits: string[] = [];
  for (let d = 0; d < 10; d++)
    digits.push(formatNumber(d, locale2, { useGrouping: false }));
  return text.replace(/[0-9]/g, (digit) => digits[Number(digit)] ?? digit);
}

/** Nearest ancestor with an explicit `dir` of `ltr` or `rtl` (crossing shadow roots). */
export function inheritedDirection(element: Element): 'ltr' | 'rtl' | undefined {
  let node: Element | null =
    element.parentElement ??
    (element.getRootNode() as ShadowRoot).host ??
    null;
  while (node) {
    const dir = node.getAttribute('dir')?.trim().toLowerCase();
    if (dir === 'ltr' || dir === 'rtl') return dir;
    if (dir === 'auto') return undefined;
    node =
      node.parentElement ?? (node.getRootNode() as ShadowRoot).host ?? null;
  }
  return undefined;
}

/** Localisation of a badge: per-element catalog, numbering system and test locale. */
export class BadgeText extends LocalizeController {
  constructor(
    host: ControllerHost,
    private readonly catalog: Messages,
    private readonly options: () => {
      numberingSystem: string;
      pseudo: WarBadgePseudo;
    },
  ) {
    super(host, catalog);
  }

  override message(key: string, values?: MessageValues): string {
    const { numberingSystem } = this.options();
    const locale = numberingSystem
      ? withNumbering(this.locale, numberingSystem)
      : this.locale;
    return this.catalog.format(key, locale, values);
  }

  /** Text for the screen: pseudo-localised and flagged when the language lacks it. */
  visible(key: string, values?: MessageValues): string {
    const { pseudo } = this.options();
    return pseudoText(
      this.message(key, values),
      pseudo,
      !this.catalog.has(key, this.locale) && this.locale.split('-')[0] !== 'en',
    );
  }
}
