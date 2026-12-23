
export const monotonicNow = (
  performanceApi: Pick<Performance, 'now'> | undefined = globalThis.performance,
): number =>
  typeof performanceApi?.now === 'function' ? performanceApi.now() : Date.now();
