import { getRatingProviderValues } from '../../base/ui-config-providers.js';
import { PROVIDED } from './resizable-box-values.js';
import type { WarResizableBoxDiagnostic } from './resizable-box-types.js';
import { getResizableBoxHost } from './resizable-box-host.js';
import { ResizableBoxBaseState } from './resizable-box-base-state.js';

/** Provider defaults and configuration diagnostics of the resizable box. */
export abstract class ResizableBoxBaseProvider extends ResizableBoxBaseState {
  /** Copies the provider defaults into the properties the page did not set. @exception default-path */
  private readonly applyProvider = (): void => {
    const host = getResizableBoxHost(this);
    const values = getRatingProviderValues(this) as unknown as Record<
      string,
      unknown
    >;
    host.applyingProvider = true;
    for (const key of PROVIDED) {
      if (host.explicit.has(key) || values[key] === undefined) continue;
      (this as unknown as Record<string, unknown>)[key] = values[key];
    }
    host.applyingProvider = false;
  };


  private warnedDiagnostics = false;


  /** Accessibility and usage problems of this configuration, as data. @exception default-path */
  getConfigDiagnostics(): WarResizableBoxDiagnostic[] {
    const host = getResizableBoxHost(this);
    const found: WarResizableBoxDiagnostic[] = [];
    if (!this.label)
      found.push({
        code: 'no-label',
        message:
          'set a label so the group has a name that tells it apart from other resizable boxes.',
      });
    if (
      host.activeHandles.length &&
      host.minWidth === null &&
      host.maxWidth === null &&
      host.minHeight === null &&
      host.maxHeight === null
    )
      found.push({
        code: 'no-bounds',
        message:
          'set min and max sizes so the box cannot be resized to nothing or past its container.',
      });
    if (host.activeHandles.length && !(host.step > 0))
      found.push({
        code: 'no-keyboard-step',
        message: 'set a positive step so the keyboard can resize the box.',
      });
    return found;
  }
}
