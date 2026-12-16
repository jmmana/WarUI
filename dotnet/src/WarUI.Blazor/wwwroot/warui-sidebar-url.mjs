// packages/components/dist/components/sidebar/sidebar-url.js
var e = (e) => {
	if (!e) return;
	let t = /^\s*([a-z][a-z\d+.-]*):/i.exec(e)?.[1]?.toLowerCase();
	return !t || [
		"http",
		"https",
		"mailto",
		"tel"
	].includes(t) ? e : void 0;
};
export { e as t };
