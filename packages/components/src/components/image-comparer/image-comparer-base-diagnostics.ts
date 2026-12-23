import { getImageComparerHost } from './image-comparer-host.js';
import { ImageComparerBaseAnalysis } from './image-comparer-base-analysis.js';

/** Diagnostics of the image comparer. */
export abstract class ImageComparerBaseDiagnostics extends ImageComparerBaseAnalysis {
  /** Local timings and warnings. Nothing is sent anywhere. */
  diagnostics(): {
    renders: number;
    lastRenderMs: number;
    withinBudget: boolean;
    loading: { before: boolean; after: boolean };
    broken: number;
    warnings: string[];
  } {
    const host = getImageComparerHost(this);
    const broken = Object.keys(host.broken).filter(
      (k) => host.broken[k],
    ).length;
    const warnings: string[] = [];
    if (broken) warnings.push(`${broken} image(s) failed to load`);
    if (!this.getDiagnostics().withinBudget)
      warnings.push('The last render was over budget');
    return {
      ...this.getDiagnostics(),
      loading: this.loadState,
      broken,
      warnings,
    };
  }
}
