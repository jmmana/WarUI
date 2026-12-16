import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { n as r } from "./warui-toggle-button-intl.mjs";
// packages/components/dist/components/toggle-button/features/badge.js
var i = e`
  [part='badge'] {
    flex: none;
    min-inline-size: 1.4em;
    padding-inline: 0.4em;
    border-radius: 999px;
    text-align: center;
    font-size: 0.8em;
    background: var(
      --war-color-surface-variant,
      color-mix(in srgb, currentColor 20%, transparent)
    );
    color: inherit;
  }
  [part='badge'][data-variant='accent'] {
    background: var(--war-color-danger);
    color: var(--war-color-on-danger);
  }
  [part='badge'][data-variant='subtle'] {
    background: transparent;
    border: 1px solid currentColor;
  }
  [part='badge'] {
    display: inline-flex;
    align-items: center;
    align-self: center;
  }
`;
function a(e) {
	let i = e, a = r(i.badge, i.effectiveLocale), o = ["accent", "subtle"].includes(String(i.badgeVariant)) ? String(i.badgeVariant) : "default";
	return a ? t`<span part="badge" data-variant=${o}>${a}</span>` : n;
}
export { a as render, i as styles };
