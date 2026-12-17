// ../gemini-lote3/packages/core/dist/code-view/lang-csharp.js
var e = (e) => e.split(/\s+/).filter(Boolean), t = e("public private protected internal static readonly const abstract virtual override sealed async extern unsafe volatile new partial required file"), n = {
	id: "csharp",
	label: "C#",
	aliases: [
		"cs",
		"c#",
		"c-sharp",
		"dotnet"
	],
	keywords: e("abstract as base class const delegate enum event explicit extern fixed implicit in interface internal is lock namespace new operator out override params private protected public readonly ref sealed sizeof stackalloc static struct this typeof unchecked unsafe using virtual volatile checked checked unmanaged"),
	control: e("break case catch continue default do else finally for foreach goto if return switch throw try while"),
	types: e("bool byte char decimal double float int long nint nuint object sbyte short string uint ulong ushort void"),
	constants: [
		"true",
		"false",
		"null"
	],
	typeLead: e("new is as typeof sizeof class struct interface record where using :"),
	declWords: e("class struct interface enum record namespace delegate"),
	funcWords: [],
	modifiers: t,
	doc: "///",
	chars: !0,
	verbatim: !0,
	interpolated: !0,
	raw3: !0,
	preproc: !0,
	attr: "cs",
	generics: !0,
	csharp: !0,
	suffix: /^(?:[uU][lL]?|[lL][uU]?|[fFdDmM])$/
};
export { e as n, n as t };
