import { n as e, t } from "./warui-lang-csharp.mjs";
// ../gemini-lote3/packages/core/dist/code-view/lang-defs.js
var n = e("boolean byte char double float int long short void var"), r = {
	id: "java",
	label: "Java",
	aliases: [],
	keywords: e("abstract assert class const enum extends final implements import instanceof interface native new package private protected public static strictfp super synchronized this throws transient volatile record sealed permits non-sealed var yield"),
	control: e("break case catch continue default do else finally for goto if return switch throw try while"),
	types: n,
	constants: [
		"true",
		"false",
		"null"
	],
	typeLead: e("new instanceof extends implements throws class interface enum record"),
	declWords: e("class interface enum record package"),
	funcWords: [],
	modifiers: e("public private protected static final abstract synchronized native default"),
	doc: "/**",
	chars: !0,
	raw3: !0,
	attr: "at",
	generics: !0,
	suffix: /^[lLfFdD]$/
}, i = e("async await class const debugger delete export extends function get import in instanceof let new of set static super this typeof var void with yield"), a = {
	id: "javascript",
	label: "JavaScript",
	aliases: [
		"js",
		"jsx",
		"mjs",
		"cjs",
		"node"
	],
	keywords: i,
	control: e("break case catch continue default do else finally for if return switch throw try while"),
	types: [],
	constants: [
		"true",
		"false",
		"null",
		"undefined",
		"NaN",
		"Infinity"
	],
	typeLead: [
		"new",
		"extends",
		"instanceof"
	],
	declWords: ["class"],
	funcWords: ["function"],
	modifiers: [],
	doc: "/**",
	singleQuoteString: !0,
	backtick: "template",
	regex: !0,
	attr: "at",
	suffix: /^n$/
}, o = {
	...a,
	id: "typescript",
	label: "TypeScript",
	aliases: [
		"ts",
		"tsx",
		"mts",
		"cts"
	],
	keywords: [...i, ...e("abstract as declare enum implements interface keyof namespace override private protected public readonly satisfies type is infer module asserts unique")],
	types: e("any bigint boolean never number object string symbol unknown void"),
	typeLead: e("new extends implements instanceof as satisfies : is keyof typeof"),
	declWords: e("class interface enum type namespace"),
	modifiers: e("public private protected readonly static abstract declare override"),
	generics: !0
}, s = {
	id: "go",
	label: "Go",
	aliases: ["golang"],
	keywords: e("chan const func interface map package range struct type var import go defer select"),
	control: e("break case continue default else fallthrough for goto if return switch"),
	types: e("bool byte complex64 complex128 error float32 float64 int int8 int16 int32 int64 rune string uint uint8 uint16 uint32 uint64 uintptr any"),
	constants: [
		"true",
		"false",
		"nil",
		"iota"
	],
	typeLead: [],
	declWords: e("type package"),
	funcWords: ["func"],
	modifiers: [],
	doc: null,
	chars: !0,
	backtick: "raw",
	suffix: /^i$/
}, c = {
	id: "rust",
	label: "Rust",
	aliases: ["rs"],
	keywords: e("as async await const crate dyn enum extern fn impl in let mod move mut pub ref self Self static struct super trait type unsafe use where union"),
	control: e("break continue else for if loop match return while"),
	types: e("bool char f32 f64 i8 i16 i32 i64 i128 isize str u8 u16 u32 u64 u128 usize"),
	constants: [
		"true",
		"false",
		"None",
		"Some",
		"Ok",
		"Err"
	],
	typeLead: e("impl for as dyn struct enum trait type :"),
	declWords: e("struct enum trait type mod union"),
	funcWords: ["fn"],
	modifiers: ["pub"],
	doc: "//!",
	nestedBlock: !0,
	chars: !0,
	lifetimes: !0,
	macros: !0,
	rustRaw: !0,
	attr: "rust",
	generics: !0,
	suffix: /^(?:[iu](?:8|16|32|64|128|size)|f32|f64)$/
};
export { t as csharp, s as go, r as java, a as javascript, c as rust, o as typescript };
