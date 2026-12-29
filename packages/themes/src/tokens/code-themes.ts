/** Colours of the built-in code block themes; every text colour holds 4.5:1 on its background. */
export const codeThemes = {
  'github-light': { background: '#f6f8fa', text: '#24292f', border: '#d0d7de' },
  'github-dark': { background: '#161b22', text: '#c9d1d9', border: '#30363d' },
  monokai: { background: '#272822', text: '#f8f8f2', border: '#49483e' },
  nord: { background: '#2e3440', text: '#d8dee9', border: '#4c566a' },
} as const;

export type CodeThemeName = keyof typeof codeThemes;
