import { codeThemes, type CodeThemeName } from '@warlockcode/warui-themes';

export type MdPreviewTheme = 'default' | 'github' | 'editorial' | 'compact';

export const mdPreviewThemeNames = ['github', 'editorial', 'compact'] as const;

/** The prose rules of one `previewTheme` under `root`; `default` adds none. */
export function getPreviewThemeRules(root: string, theme: string): string {
  if (theme === 'github')
    return `
${root} :is(h1, h2) { border-block-end: 1px solid var(--_border); padding-block-end: 0.3em; }
${root} code { background: color-mix(in srgb, currentColor 8%, transparent); border-radius: var(--_radius); padding: 0.1em 0.3em; }
${root} pre code { background: transparent; padding: 0; }
${root} :is(th, td) { border: 1px solid var(--_border); padding: 0.3rem 0.6rem; }`;
  if (theme === 'editorial')
    return `
${root} { font-family: Georgia, 'Times New Roman', serif; font-size: 1.0625rem; line-height: 1.75; }
${root} > * { max-inline-size: 70ch; margin-inline: auto; }
${root} :is(h1, h2, h3) { line-height: 1.25; }`;
  if (theme === 'compact')
    return `
${root} { font-size: 0.8125rem; line-height: 1.35; }
${root} :is(p, ul, ol, pre, table, blockquote) { margin-block: 0.4em; }
${root} :is(h1, h2, h3) { margin-block: 0.6em 0.3em; }`;
  return '';
}

/** The code block colours of one `codeTheme`; `auto` keeps those of the theme. */
export function getCodeThemeRules(root: string, name: string): string {
  if (!Object.hasOwn(codeThemes, name)) return '';
  const { background, text, border } = codeThemes[name as CodeThemeName];
  return `
${root} pre { background: ${background}; color: ${text}; border-color: ${border}; }
${root} pre code { color: inherit; }`;
}
