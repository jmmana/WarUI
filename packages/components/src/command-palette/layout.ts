import { css } from 'lit';

/** Public theming tokens with their documented defaults. All cascade. */
export const layoutTokens = {
  '--war-cp-radius': 'var(--war-radius-lg)',
  '--war-cp-shadow': 'var(--war-elevation-md)',
  '--war-cp-gap': 'var(--war-space-md)',
  '--war-cp-padding-x': 'var(--war-space-lg)',
  '--war-cp-region-border': 'var(--war-color-border)',
  '--war-cp-preview-divider': 'var(--war-color-border)',
  '--war-cp-focus-ring-width': 'var(--war-focus-width)',
} as const;

export type LayoutToken = keyof typeof layoutTokens;

/** Elements exposed through `part` attributes. Class names equal part names. */
export const layoutParts = [
  'panel',
  'header',
  'body',
  'list',
  'preview',
  'divider',
  'footer',
] as const;

/** Builds a CSS rule that sets the given tokens. Unsafe values are skipped. */
export function generateTokenCss(
  values: Partial<Record<LayoutToken, string>>,
  selector = ':root',
): string {
  let lines = '';
  for (const name of Object.keys(layoutTokens) as LayoutToken[]) {
    const value = values[name]?.trim();
    if (!value || /[;{}]/.test(value)) continue;
    lines += `  ${name}: ${value};\n`;
  }
  return `${selector} {\n${lines}}`;
}

/** Layout styles. Logical properties only; every token has a var() fallback. */
export const layoutStyles = css`
  .panel {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border: var(--war-border-width, 1px) solid
      var(--war-cp-region-border, var(--war-color-border));
    border-radius: var(--war-cp-radius, var(--war-radius-lg));
    box-shadow: var(--war-cp-shadow, var(--war-elevation-md));
    background: var(--war-color-surface, Canvas);
  }
  .header,
  .footer {
    display: flex;
    gap: var(--war-cp-gap, var(--war-space-md));
    padding-block: var(--war-space-sm);
    padding-inline: var(--war-cp-padding-x, var(--war-space-lg));
    border-style: solid;
    border-width: 0;
    border-color: var(--war-cp-region-border, var(--war-color-border));
  }
  .header {
    border-block-end-width: var(--war-border-width, 1px);
  }
  .footer {
    justify-content: space-between;
    border-block-start-width: var(--war-border-width, 1px);
  }
  .body {
    display: flex;
    flex: 1 1 auto;
    min-block-size: 0;
    gap: var(--war-cp-gap, var(--war-space-md));
  }
  .list,
  .preview {
    flex: 1 1 0;
    min-inline-size: 0;
    overflow: auto;
    padding-inline: var(--war-cp-padding-x, var(--war-space-lg));
  }
  .list {
    margin-block: 0;
    list-style: none;
  }
  .divider {
    flex: none;
    inline-size: var(--war-border-width, 1px);
    background: var(--war-cp-preview-divider, var(--war-color-border));
  }
  .body[data-preview-position='start'] .preview {
    order: -2;
  }
  .body[data-preview-position='start'] .divider {
    order: -1;
  }
  .label {
    unicode-bidi: isolate;
    text-align: start;
  }
  .panel :focus-visible {
    outline-style: solid;
    outline-color: var(--war-focus-ring-color, var(--war-color-focus-ring));
    outline-width: max(
      2px,
      var(--war-cp-focus-ring-width, var(--war-focus-width, 2px))
    );
    outline-offset: var(--war-focus-ring-offset, 2px);
  }
  @media (forced-colors: active) {
    .panel {
      box-shadow: none;
      border-color: CanvasText;
    }
    .header,
    .footer {
      border-color: CanvasText;
    }
    .divider {
      background: CanvasText;
    }
    .panel :focus-visible {
      outline-color: Highlight;
    }
  }
`;