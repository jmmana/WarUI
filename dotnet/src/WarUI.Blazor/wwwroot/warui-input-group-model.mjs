// packages/components/dist/components/input-group/input-group-model.js
var e = {
	US: {
		dial: "1",
		flag: "🇺🇸",
		groups: [
			3,
			3,
			4
		]
	},
	CO: {
		dial: "57",
		flag: "🇨🇴",
		groups: [
			3,
			3,
			4
		]
	},
	ES: {
		dial: "34",
		flag: "🇪🇸",
		groups: [
			3,
			3,
			3
		]
	},
	FR: {
		dial: "33",
		flag: "🇫🇷",
		groups: [
			1,
			2,
			2,
			2,
			2
		]
	}
};
function t(t, n) {
	let r = t.replace(/\D/g, ""), i = e[n]?.groups ?? [
		3,
		3,
		4
	], a = [];
	for (let e of i) {
		if (!r) break;
		a.push(r.slice(0, e)), r = r.slice(e);
	}
	return a.join(" ");
}
function n(t, n) {
	let r = t.replace(/\D/g, "");
	return r ? `+${e[n]?.dial ?? "1"}${r}` : "";
}
function r(t, n) {
	let r = (e[n]?.groups ?? [
		3,
		3,
		4
	]).reduce((e, t) => e + t, 0);
	return t.replace(/\D/g, "").length === r;
}
var i = [
	{
		id: "length",
		label: "At least 8 characters",
		test: (e) => e.length >= 8
	},
	{
		id: "upper",
		label: "An upper case letter",
		test: (e) => /[A-Z]/.test(e)
	},
	{
		id: "number",
		label: "A number",
		test: (e) => /\d/.test(e)
	},
	{
		id: "symbol",
		label: "A symbol",
		test: (e) => /[^A-Za-z0-9]/.test(e)
	}
];
function a(e) {
	let t = /^#?([\da-f]{6})$/i.exec(e.trim());
	if (!t) return;
	let n = parseInt(t[1], 16);
	return [
		n >> 16,
		n >> 8 & 255,
		n & 255
	];
}
function o(e) {
	let t = /^rgb\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)\s*\)$/i.exec(e.trim()), n = t ? t.slice(1, 4).map(Number) : a(e);
	return !n || n.some((e) => e > 255) ? "" : `#${n.map((e) => e.toString(16).padStart(2, "0")).join("")}`;
}
function s(e, t) {
	let n = a(e);
	return n ? t === "rgb" ? `rgb(${n.join(", ")})` : e.toLowerCase() : e;
}
var c = /* @__PURE__ */ new Map([
	["currency", { parts: [{
		name: "currency",
		label: "Currency",
		options: [
			"USD",
			"EUR",
			"JPY",
			"COP"
		].map((e) => ({
			value: e,
			label: e
		})),
		value: "USD"
	}, {
		name: "amount",
		label: "Amount",
		inputmode: "decimal"
	}] }],
	["phone", { parts: [{
		name: "country",
		label: "Country",
		options: Object.entries(e).map(([e, t]) => ({
			value: e,
			label: `${t.flag} +${t.dial}`
		})),
		value: "US"
	}, {
		name: "number",
		label: "Phone number",
		type: "tel",
		inputmode: "tel",
		autocomplete: "tel-national"
	}] }],
	["url", {
		parts: [{
			name: "protocol",
			label: "Protocol",
			options: []
		}, {
			name: "host",
			label: "Address",
			inputmode: "url"
		}],
		normalize: (e) => e.trim().replace(/^[a-z]+:\/\//i, "")
	}],
	["password", { parts: [{
		name: "password",
		label: "Password",
		type: "password",
		autocomplete: "new-password"
	}] }],
	["search", { parts: [{
		name: "query",
		label: "Search",
		type: "search"
	}] }],
	["tags", { parts: [{
		name: "tag",
		label: "Add a tag"
	}] }],
	["date", { parts: [{
		name: "text",
		label: "Date (YYYY-MM-DD)",
		placeholder: "YYYY-MM-DD"
	}, {
		name: "picker",
		label: "Pick a date",
		type: "date",
		width: "10rem"
	}] }],
	["otp", { parts: [] }],
	["quantity", { parts: [{
		name: "quantity",
		label: "Quantity",
		type: "number",
		width: "6rem"
	}, {
		name: "slider",
		label: "Quantity slider",
		type: "range"
	}] }],
	["color", { parts: [{
		name: "swatch",
		label: "Colour picker",
		type: "color",
		width: "3rem"
	}, {
		name: "color",
		label: "Colour value"
	}] }],
	["address", { parts: [
		{
			name: "street",
			label: "Street",
			autocomplete: "street-address"
		},
		{
			name: "city",
			label: "City",
			autocomplete: "address-level2"
		},
		{
			name: "zip",
			label: "Postal code",
			autocomplete: "postal-code"
		}
	] }]
]);
function l(e) {
	let t = {
		a: "á",
		e: "é",
		i: "í",
		o: "ó",
		u: "ú",
		c: "ç",
		n: "ñ"
	};
	return `⟦${e.replace(/[aeioucn]/g, (e) => t[e])}~~⟧`;
}
var u = {
	async setData(e, t) {
		let n = e;
		return n.values = t, await n.updateComplete, n.getState();
	},
	async interact(e, t, n) {
		let r = e;
		await r.updateComplete;
		let i = r.shadowRoot?.querySelector(`[data-part="${t}"]`);
		if (!i) throw Error(`No part named ${t}`);
		return i.value = n, i.dispatchEvent(new Event("input", { bubbles: !0 })), i.dispatchEvent(new Event("change", { bubbles: !0 })), await r.updateComplete, r.getState();
	}
};
export { o as a, l as c, t as i, n as l, i as n, c as o, s as r, r as s, e as t, u };
