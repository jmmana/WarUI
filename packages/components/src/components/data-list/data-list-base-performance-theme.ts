import { DataListBasePagingScroll } from './data-list-base-paging-scroll.js';
import { getDataListHost } from './data-list-host.js';
import { applyOps,applyTheme,checkHydration,checkPerfBudget,exportTokens,getHydrationSignature,getPartNames,getPerfMetrics,getPerfSettings,getPerformanceMode,getTheme,getTokens,partClass,perfOverlayView,resolvedScheme,runOffThread,setTheme,startFrameMeter,stopFrameMeter,transaction } from './data-list-performance-theme.js';
import { evaluateBudget,hydrationMismatch,type WarDataListDeltaOp,type WarDataListPerfMetrics,type WarDataListPerfMode } from './perf.js';
import type { WarDataListThemeName } from './theme.js';
import type { WarDataListItem } from './types.js';

export class DataListBasePerformanceTheme extends DataListBasePagingScroll {
  getPerformanceMode(): WarDataListPerfMode { return getPerformanceMode(getDataListHost(this)); }

  getPerfSettings(): { overscan: number; animations: boolean; images: 'eager' | 'lazy'; } { return getPerfSettings(getDataListHost(this)); }

  /** Starts sampling animation frames for fps and jank reporting. */
  startFrameMeter(): void { startFrameMeter(getDataListHost(this)); }

  stopFrameMeter(): void { stopFrameMeter(getDataListHost(this)); }

  getPerfMetrics(): WarDataListPerfMetrics { return getPerfMetrics(getDataListHost(this)); }

  checkPerfBudget(): ReturnType<typeof evaluateBudget> { return checkPerfBudget(getDataListHost(this)); }

  /** Applies a burst of upserts, removals and moves with a single render. */
  applyOps(ops: WarDataListDeltaOp<WarDataListItem>[]): { added: number; updated: number; removed: number; } { return applyOps(getDataListHost(this), ops); }

  /** Runs several changes as one history step and one render. */
  transaction(change: () => void): void { transaction(getDataListHost(this), change); }

  getHydrationSignature(count = 20): string { return getHydrationSignature(getDataListHost(this), count); }

  checkHydration(serverSignature: string, count = 20,): ReturnType<typeof hydrationMismatch> { return checkHydration(getDataListHost(this), serverSignature, count); }

  /** Sorts or filters off the main thread when a worker is available. */
  runOffThread<A, R>(task: (arg: A) => R, arg: A, signal?: AbortSignal,): Promise<R> { return runOffThread<A, R>(getDataListHost(this), task, arg, signal); }

  private perfOverlayView() { return perfOverlayView(getDataListHost(this)); }

  getTheme(): WarDataListThemeName { return getTheme(getDataListHost(this)); }

  setTheme(theme: WarDataListThemeName): void { setTheme(getDataListHost(this), theme); }

  private resolvedScheme(): 'light' | 'dark' | 'high-contrast' { return resolvedScheme(getDataListHost(this)); }

  /** Tokens in effect: documented defaults, density and size scales, then overrides. */
  getTokens(): Record<string, string> { return getTokens(getDataListHost(this)); }

  exportTokens(format: 'json' | 'css' = 'json'): string { return exportTokens(getDataListHost(this), format); }

  getPartNames(): string[] { return getPartNames(getDataListHost(this)); }

  private applyTheme(): void { applyTheme(getDataListHost(this)); }

  private partClass(part: string): string | undefined { return partClass(getDataListHost(this), part); }
}
