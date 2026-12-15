import { r as e } from "./warui-lit.mjs";
import { a as t, t as n } from "./warui-lit-html.mjs";
import { t as r } from "./warui-alert-dialog-i18n.mjs";
// packages/components/dist/components/alert-dialog/features/details.js
var i = (e) => e, a = e`
  details {
    margin: 0 0 var(--_gap);
  }
  .callout {
    padding: 0.5rem 0.75rem;
    border-inline-start: 4px solid var(--_accent);
    background: var(--war-color-surface-variant);
  }
  pre {
    overflow: auto;
    max-block-size: 8rem;
    white-space: pre-wrap;
  }
`;
function o(e, a, o) {
	let s = i(e);
	return a === "top" ? t`${e.callout ? t`<p class="callout" part="callout" role="note">
            ${e.callout}
          </p>` : n}${e.items.length ? t`<details class="items">
            <summary>
              ${r(s.language, e.items.length, o.item, o.items)}
            </summary>
            <ul>
              ${e.items.map((e) => t`<li><bdi>${e}</bdi></li>`)}
            </ul>
          </details>` : n}` : !e.errorCode && !e.details ? n : t`<details class="technical">
    <summary>${o.details}</summary>
    ${e.errorCode ? t`<code>${e.errorCode}</code>` : n}
    <pre>${e.details}</pre>
  </details>`;
}
export { o as render, a as styles };
