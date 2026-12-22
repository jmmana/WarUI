import * as codeView from '@warlockcode/warui-core/code-view';
type TokenCategory = codeView.TokenCategory;

/** Theme colour roles used for each token category, and the extra cue that does not rely on colour. */
export interface TokenStyle {
  role:
    | 'primary'
    | 'secondary'
    | 'success'
    | 'warning'
    | 'info'
    | 'danger'
    | 'neutral'
    | 'on-surface';
  weight?: '600';
  style?: 'italic';
  decoration?: 'underline dotted';
}

/**
 * One source of truth for token colours: the stylesheet is generated from it and the contrast test
 * checks every role against the surface in every theme (CODEV-A13-F01, A13-F04, A13-F05).
 * Categories share a colour only when another cue (weight, italics, underline) tells them apart.
 */
export const tokenStyles: Record<TokenCategory, TokenStyle> = {
  text: { role: 'on-surface' },
  keyword: { role: 'primary', weight: '600' },
  'keyword-ddl': { role: 'primary', weight: '600' },
  'keyword-dml': { role: 'primary', weight: '600' },
  'keyword-control': { role: 'secondary', weight: '600' },
  function: { role: 'info' },
  'function-aggregate': { role: 'info', weight: '600' },
  procedure: { role: 'info', style: 'italic' },
  type: { role: 'secondary' },
  identifier: { role: 'on-surface' },
  'identifier-quoted': { role: 'on-surface', decoration: 'underline dotted' },
  qualifier: { role: 'neutral' },
  parameter: { role: 'danger' },
  variable: { role: 'danger', style: 'italic' },
  string: { role: 'success' },
  number: { role: 'warning' },
  operator: { role: 'neutral' },
  comment: { role: 'neutral', style: 'italic' },
  punctuation: { role: 'neutral' },
  constant: { role: 'warning', weight: '600' },
  error: { role: 'danger', decoration: 'underline dotted' },
};

/** Builds the `.t-{category}` colour rules, overridable through `--war-{component}-token-*` properties. */
export function getTokenRules(component: string): string {
  return Object.entries(tokenStyles)
    .map(([category, s]) => {
      const prefix = `--war-${component}-token-${category}`;
      return `.t-${category}{color:var(${prefix},var(--war-color-${s.role}));${
        s.weight ? `font-weight:var(${prefix}-weight,${s.weight});` : ''
      }${s.style ? `font-style:var(${prefix}-style,${s.style});` : ''}${
        s.decoration ? `text-decoration:${s.decoration};` : ''
      }}`;
    })
    .join('\n');
}
