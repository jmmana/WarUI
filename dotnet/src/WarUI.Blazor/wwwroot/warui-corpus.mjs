// packages/components/dist/components/word-cloud/features/corpus.js
var e = {
	en: "a an and are as at be but by for from has have he her his i if in is it its of on or she that the their they this to was we were will with you your not so than then there these those what which who",
	es: "a al algo ante con como cual cuando de del desde donde el ella ellos en entre era es esta este esto fue ha la las le les lo los mas me mi muy no nos o para pero por que se si sin sobre su sus te tu un una uno y ya",
	de: "aber als am an auch auf aus bei bin bis da das dass dem den der des die ein eine einen er es für hat ich ihr im in ist mit nicht noch nur oder sich sie sind und von war wir zu"
};
function t(t) {
	let n = t.resolvedLocale, r = n.split("-")[0], i = /* @__PURE__ */ new Set([...t.removeStopWords ? (e[r] ?? e.en).split(" ") : [], ...t.stopWords.map((e) => t.fold(e))]), a = [], o = Intl.Segmenter;
	if (o) for (let e of new o(n, { granularity: "word" }).segment(t.corpus)) e.isWordLike && a.push(e.segment);
	else for (let e of t.corpus.matchAll(/[\p{L}\p{N}']+/gu)) a.push(e[0]);
	let s = a.filter((e) => !i.has(t.fold(e)));
	if (t.ngramSize < 2) return s;
	let c = [];
	for (let e = 0; e + t.ngramSize <= s.length; e++) c.push(s.slice(e, e + t.ngramSize).join(" "));
	return c;
}
function n(e) {
	let n = t(e);
	e.stats.tokens = n.length;
	let r = /* @__PURE__ */ new Map();
	for (let t of n) {
		let n = e.fold(t), i = r.get(n);
		i ? i.value += 1 : r.set(n, {
			text: t,
			value: 1
		});
	}
	return [...r.values()];
}
export { n as count };
