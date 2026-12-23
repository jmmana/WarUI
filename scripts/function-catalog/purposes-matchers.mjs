// Matcher builders for the purpose rules (see purposes.mjs).
export const key = (re) => (fn, ctx) => re.test(ctx.key);
export const api = (re) => (fn) => re.test(fn.apis);
export const all = (...tests) => (fn, ctx) => tests.every((t) => t(fn, ctx));
export const any = (...tests) => (fn, ctx) => tests.some((t) => t(fn, ctx));
export const not = (test) => (fn, ctx) => !test(fn, ctx);
export const src = (re) => (fn, ctx) => re.test(ctx.src);
export const kind = (re) => (fn) => re.test(fn.kind);
export const small = (maxTokens) => (fn) => fn.body_tokens <= maxTokens;
