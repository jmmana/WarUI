// Purpose rules (a11y, theme and layout); see purposes.mjs.
import { key, api, all, any, not, src, kind, small } from './purposes-matchers.mjs';

export const A11Y_THEME_LAYOUT_PURPOSES = [
  // ---------- a11y ----------
  { id: 'a11y/emit-announcement', area: 'a11y', name: 'emitAnnouncement',
    label: 'Speaks a message to screen readers through a polite or assertive live region',
    match: key(/^(announce|say|speak|announce-change|live|polite|assertive|live-announce|announce-status|announce-message|notify-screen-reader)$/) },
  { id: 'a11y/get-accessible-name', area: 'a11y', name: 'getAccessibleName',
    label: 'Builds the accessible name: author label, aria-labelledby text, or a built-in fallback string',
    match: any(key(/^(accessible-name|aria-label|computed-label|accessible-label|host-label|resolved-label|label-for|aria-name)$/),
      all(key(/^name$/), src(/label|aria|text|title|alt/i), not(kind(/getter/)))) },

  // ---------- theme ----------
  { id: 'theme/create-theme', area: 'theme', name: 'createTheme',
    label: 'Generates a full component theme (all tokens) from a few brand values',
    match: key(/^create-theme$/) },
  { id: 'theme/format-theme-tokens', area: 'theme', name: 'formatThemeTokens',
    label: 'Serialises the current theme tokens as CSS custom properties text',
    match: key(/^(export-token|token-to-css|theme-css|export-theme|tokens-to-css|export-css)$/) },
  { id: 'theme/apply-theme-tokens', area: 'theme', name: 'applyThemeTokens',
    label: 'Sets theme tokens as custom properties on the host, dropping invalid entries',
    match: key(/^(apply-token|apply-theme-token|set-token|apply-custom-propertie)$/) },
  { id: 'theme/compute-luminance', area: 'theme', name: 'computeLuminance',
    label: 'WCAG relative luminance of a colour (sRGB channels linearised)',
    match: key(/^(luminance|relative-luminance|lin|channel|srgb-to-linear|linearize|linear|to-linear|srgb|lum)$/) },
  { id: 'theme/compute-contrast-ratio', area: 'theme', name: 'computeContrastRatio',
    label: 'WCAG contrast ratio between two colours',
    match: any(key(/^(contrast-ratio|contrast|wcag-ratio|contrast-of|diagram-contrast-ratio|wcag-contrast|ratio)$/)) },
  { id: 'theme/parse-color', area: 'theme', name: 'parseColor',
    label: 'Parses a CSS colour (#rgb, #rrggbb, rgb()/rgba()) into channels',
    match: key(/^(parse-color|parse-css-color|rgb-of|hex-to-rgb|to-rgb|parse-hex|parse-rgb|color-to-rgb|rgb)$/) },
  { id: 'theme/resolve-density', area: 'theme', name: 'resolveDensity',
    label: 'Resolves the density (compact/normal/comfortable) from the element, an ancestor or the document',
    match: key(/^(inherited-density|effective-density|resolved-density|region-density|resolve-density|density-of|current-density)$/) },
  { id: 'theme/resolve-theme', area: 'theme', name: 'resolveTheme',
    label: 'Resolves the active theme (light/dark/high-contrast) of an element',
    match: key(/^(resolve-theme|resolved-theme|effective-theme|current-theme|active-theme|theme-of|inherited-theme)$/) },
  { id: 'theme/apply-theme', area: 'theme', name: 'applyTheme',
    label: 'Reflects theme, density and local token fallbacks on the host without global styles',
    match: key(/^(apply-theme|sync-theme|apply-theme-scope|install-theme-sheet|apply-theme-class)$/) },

  // ---------- layout / motion ----------
  { id: 'layout/is-reduced-motion', area: 'layout', name: 'isReducedMotion',
    label: 'True when motion should be reduced (attribute or prefers-reduced-motion)',
    match: any(key(/^(reduced-motion|prefer-reduced-motion|reduced-motion-active|motion-reduced|should-reduce-motion|prefers-reduced-motion|is-reduced-motion|reduce-motion|motion-allowed|allow-motion|should-animate|animation-allowed)$/),
      all(api(/media:reduced-motion/), small(60))) },

];
