// packages/components/dist/components/split-button/features/hooks.js
var e = (e, t) => e.trackHook?.(t), t = (e, t, n) => e.actionErrorHook?.(t, n), n = (e, t) => e.actionCompleteHook?.(t);
export { n as completed, t as failed, e as track };
