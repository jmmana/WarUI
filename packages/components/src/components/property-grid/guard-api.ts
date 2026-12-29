/** The methods of `war-property-grid` that keep unsaved changes safe. */
import { PropertyGridSourceApi } from './source-api.js';
import type { WarPropertyReplaceOptions } from './guard-types.js';

export abstract class PropertyGridGuardApi extends PropertyGridSourceApi {
  /**
   * Binds other data: sends `war-before-data-replace` and, with
   * `guardUnsavedChanges`, asks before changes are lost.
   */
  abstract replaceData(
    data: object,
    options?: WarPropertyReplaceOptions,
  ): Promise<boolean>;

  /** Warns on leaving the page while dirty; `false` stops it. */
  abstract enableUnloadGuard(isOn?: boolean): Promise<boolean>;
}
