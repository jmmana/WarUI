import { type PropertyValues, type TemplateResult, nothing } from 'lit';

/** Private methods of WarSpinner. */
export interface SpinnerHostMethods {
  setAnchorAssociation(element: Element | undefined): void;
  willUpdate(changed: PropertyValues): void;
  updated(changed: PropertyValues): void;
  renderArtwork(hidden?: boolean): TemplateResult<1>;
  render(): typeof nothing | TemplateResult<1>;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
}
