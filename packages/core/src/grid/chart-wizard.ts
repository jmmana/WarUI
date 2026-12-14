import type { GridChartModel } from './chart-adapter-interface.js';

export interface GridWizardData {
  readonly categories: readonly string[];
  readonly series: readonly {
    readonly name: string;
    readonly values: readonly number[];
  }[];
  readonly categoryIsDate?: boolean;
}

/** Suggested chart type from the data shape. */
export function gridSuggestChartType(data: GridWizardData): string {
  if (data.categoryIsDate) return 'line';
  if (data.series.length === 1 && data.categories.length <= 8) return 'pie';
  if (data.series.length >= 2 && data.categories.length > 20) return 'line';
  return 'bar';
}

export function gridBuildWizardModel(
  data: GridWizardData,
  type: string,
): GridChartModel {
  return {
    version: 1,
    type,
    categories: data.categories,
    series: data.series,
    axisTitles: {},
  };
}

/** Wizard keeps nothing behind on cancel; finish returns the previewed model. */
export class GridChartWizard {
  readonly steps: string[] = [];
  private type: string;
  created: GridChartModel | undefined;

  constructor(private readonly data: GridWizardData) {
    this.type = gridSuggestChartType(data);
  }

  choose(type: string): GridChartModel {
    this.type = type;
    this.steps.push(`type:${type}`);
    return this.preview();
  }

  preview(): GridChartModel {
    return gridBuildWizardModel(this.data, this.type);
  }

  finish(): GridChartModel {
    this.created = this.preview();
    this.steps.push('finish');
    return this.created;
  }

  cancel(): void {
    this.created = undefined;
    this.steps.length = 0;
  }
}
