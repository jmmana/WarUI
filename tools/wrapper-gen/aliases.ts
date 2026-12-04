/**
 * Type aliases that the Custom Elements Manifest keeps as bare names. The
 * generated wrappers do not import the components package, so each alias is
 * expanded to the shape it stands for (unions only appear at the top level or
 * as `| undefined`, so no parentheses are added). `aliases.test.ts` keeps this
 * table in step with the component sources.
 */
export const typeAliases: Readonly<Record<string, string>> = {
  WarTone: "'primary' | 'neutral' | 'success' | 'warning' | 'danger' | 'info'",
  WarAppearance: "'filled' | 'outlined' | 'soft'",
  WarSize: "'xs' | 'sm' | 'md' | 'lg' | 'xl'",
  WarShape: "'circle' | 'rounded' | 'square' | 'pill'",
  WarCollapseTheme: "'light' | 'dark' | 'auto' | 'high-contrast'",
  WarCollapseDensity: "'compact' | 'comfortable' | 'spacious'",
  WarCollapsePalette:
    "'none' | 'sequential' | 'diverging' | 'categorical' | 'custom'",
  WarRatingTheme: "'auto' | 'light' | 'dark' | 'high-contrast'",
  WarRatingI18n:
    '{ locale?: string; ratingField?: string; ratingValue?: string; ratingValueLabel?: string; ratingScore?: string; ratingRequired?: string }',
  RatingIconPreset: "'star' | 'heart' | 'circle' | 'thumb'",
  WarRatingDensity: "'compact' | 'comfortable' | 'spacious'",
  WarButtonSize: "'sm' | 'md' | 'lg'",
  WarChipVariant: "'default' | 'filter' | 'choice' | 'input' | 'suggestion'",
  WarChipSize: "'sm' | 'md' | 'lg'",
  WarChipShape: "'rounded' | 'pill'",
  WarChipStatus:
    "'active' | 'success' | 'pending' | 'warning' | 'failed' | 'error' | 'info' | 'inactive'",
  WarChipTheme: "'light' | 'dark' | 'auto' | 'high-contrast'",
  WarChipDensity: "'compact' | 'normal' | 'comfortable'",
  WarChipBidi: "'isolate' | 'plaintext' | 'none'",
  WarChipAnnounceLevel: "'off' | 'brief' | 'verbose'",
  WarChipTextAlternative: "'hidden' | 'visible' | 'assistive'",
  WarChipMotion: "'auto' | 'reduce' | 'full'",
  WarBadgeVariant:
    "'primary' | 'neutral' | 'success' | 'warning' | 'danger' | 'info'",
  WarBadgeShape: "'circle' | 'rounded' | 'pill'",
  WarBadgeStatus: "'online' | 'busy' | 'away' | 'error' | 'offline'",
  WarBadgeRibbon: "'top-start' | 'top-end' | 'bottom-start' | 'bottom-end'",
  WarBadgeRibbonStyle: "'ribbon' | 'corner'",
  WarBadgePlacement: "'top-start' | 'top-end' | 'bottom-start' | 'bottom-end'",
  WarBadgeOverlap: "'rectangular' | 'circular'",
  WarBadgeHost: "'interactive' | 'static'",
  WarBadgeItem:
    '{ key?: string | number; text?: string; value?: number; label?: string; variant?: string; selected?: boolean; disabled?: boolean; hidden?: boolean }',
  WarBadgeTheme: "'light' | 'dark' | 'auto' | 'high-contrast'",
  WarBadgeDensity: "'compact' | 'comfortable' | 'spacious'",
  WarBadgeValue: 'unknown',
  WarBadgeClearOn: "'none' | 'click' | 'focus' | 'visible'",
  WarBadgeTextAlternative: "'sr' | 'visible' | 'hidden'",
  WarBadgeAnnounceLevel: "'off' | 'concise' | 'verbose'",
  WarBadgeMotion: "'auto' | 'reduce' | 'full'",
  WarBadgeClickDetail: "{ type: 'link' | 'button' }",
  WarBadgeChangeDetail:
    "{ value: number; previous: number; reason: 'increment' | 'decrement' | 'reset' | 'clear' | 'aggregate' | 'restore' | 'display'; count?: number | undefined; display?: string; full?: string }",
  WarBadgeClock:
    '{ now(): number; setTimeout(callback: () => void, delay: number): unknown; clearTimeout(handle: unknown): void }',
  ResponsiveLines:
    '{ base?: number; sm?: number; md?: number; lg?: number; xl?: number }',
  WarSkeletonTheme: "'auto' | 'light' | 'dark' | 'high-contrast'",
  WarSkeletonDensity: "'compact' | 'comfortable' | 'spacious'",
  WarSkeletonI18n:
    '{ locale?: string; loadingLabel?: string; completeLabel?: string }',
  WarBadgeBidi: "'auto' | 'ltr' | 'rtl'",
  WarBadgePseudo: "'off' | 'expand' | 'mirror' | 'full'",
  WarBadgeWritingMode:
    "'horizontal-tb' | 'vertical-rl' | 'vertical-lr' | 'sideways-rl' | 'sideways-lr'",
  WarBadgeLocaleChangeDetail:
    "{ locale: string; previous: string; direction: 'ltr' | 'rtl' }",
  WarBadgeDismissDetail: '{ value: number | null }',
  WarBadgeInteractionDetail:
    "{ action: 'click' | 'dismiss' | 'restore' | 'clear' | 'tooltip'; value: number | null }",
  Message:
    "string | { type: 'plural' | 'select'; argument: string; variants: Record<string, unknown> }",
};

/** Replaces every known alias in a type text by its expansion. */
export function expandAliases(
  type: string,
  aliases: Readonly<Record<string, string>> = typeAliases,
): string {
  return type.replace(/\b[A-Za-z_]\w*\b/g, (word, offset: number) => {
    const expansion = aliases[word];
    // Skip member accesses such as `Intl.NumberFormatOptions`.
    if (expansion === undefined || type[offset - 1] === '.') return word;
    return expansion;
  });
}

/** Names in a type text that are neither primitives, literals nor known globals. */
export function unresolvedNames(type: string): string[] {
  const known = new Set([
    'string',
    'number',
    'boolean',
    'unknown',
    'undefined',
    'null',
    'Record',
    'Intl',
    'NumberFormatOptions',
    'CustomEvent',
    'type',
    'argument',
    'variants',
    'plural',
    'select',
    'value',
    'label',
    'selected',
    'variant',
    'locale',
    'direction',
  ]);
  const withoutStrings = type.replace(/'[^']*'/g, '');
  return (withoutStrings.match(/[A-Za-z_]\w*/g) ?? []).filter(
    (word) => !known.has(word),
  );
}
