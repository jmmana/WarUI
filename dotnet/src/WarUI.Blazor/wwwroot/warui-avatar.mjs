import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
import "./warui-war-avatar.mjs";
// packages/components/dist/components/chat/features/avatar.js
function n(n) {
	let r = n.message;
	if (!r || !(n.showAvatar === "all" || n.showAvatar === "assistant" && r.role === "assistant")) return t;
	let i = r.author?.name ?? r.role;
	return e`<slot name="avatar"
    ><war-avatar
      part="avatar"
      size="sm"
      .name=${r.author?.name ?? i}
      .src=${r.author?.avatar ?? ""}
    ></war-avatar
  ></slot>`;
}
export { n as render };
