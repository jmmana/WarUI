import { getUniqueOptions } from './checkbox-group-options.js';
import type { WarCheckboxGroupOption } from './checkbox-group-types.js';
import type { PropertyValues } from 'lit';
import { getCheckboxGroupHost } from './checkbox-group-host.js';
import { CheckboxGroupBaseValidation } from './checkbox-group-base-validation.js';

/** Width, events, diagnostics and option loading of the checkbox group.
 *
 * @fires {CustomEvent<WarCheckboxGroupSelectionDetail>} war-checkbox-group-input - Cancelable selection request.
 * @fires {CustomEvent<WarCheckboxGroupSelectionDetail>} war-checkbox-group-change - Applied selection change.
 * @fires {CustomEvent<{ error: unknown }>} war-checkbox-group-load-error - Async option loading failed.
 */
export abstract class CheckboxGroupBaseApi extends CheckboxGroupBaseValidation {
  /** Records the container width class; hidden containers are ignored. */
  applyWidth(width: number): void {
    if (!(width > 0)) return;
    const next = width < 320 ? 'narrow' : width < 640 ? 'medium' : 'wide';
    if (this.getAttribute('data-width') !== next)
      this.setAttribute('data-width', next);
  }


  /** Names of the last twenty events, oldest first. */
  get eventLog(): readonly string[] {
    const host = getCheckboxGroupHost(this);
    return [...host.log];
  }


  get renderStats(): Readonly<{ renders: number; lastMs: number }> {
    const host = getCheckboxGroupHost(this);
    return { renders: host.renderCount, lastMs: host.lastRenderMs };
  }


  /** Serializable state for tests and bug reports. */
  snapshot() {
    const host = getCheckboxGroupHost(this);
    return {
      value: [...this.selectedValues],
      selection: this.selectionState,
      options: host.flatten(host.mappedOptions()).length,
      invalidOptions: this.invalidOptionCount,
      loading: host.loading,
      disabled: host.disabled,
      query: host.query,
      page: host.page,
    };
  }


  get invalidOptionCount(): number {
    const host = getCheckboxGroupHost(this);
    if (!Array.isArray(host.options)) return 1;
    return (
      host.mappedOptions().length - getUniqueOptions(host.mappedOptions()).length
    );
  }


  /** Loads an optional feature once; failures leave the group usable. */
  async loadFeature<T>(
    name: string,
    loader: () => Promise<T>,
  ): Promise<T | undefined> {
    const host = getCheckboxGroupHost(this);
    host.features.set(name, 'loading');
    this.requestUpdate();
    try {
      const result = await loader();
      host.features.set(name, 'ready');
      return result;
    } catch (error) {
      host.features.set(name, 'failed');
      host.emit('checkbox-group-error', { source: name, error });
      return undefined;
    } finally {
      this.requestUpdate();
    }
  }


  /** Clears the error state and renders custom content again. */
  retry(): void {
    const host = getCheckboxGroupHost(this);
    host.renderFailure = false;
    this.requestUpdate();
  }


  private customContent(option: WarCheckboxGroupOption): unknown {
    const host = getCheckboxGroupHost(this);
    try {
      const content: unknown = host.renderOption?.(option);
      host.lastGoodCustom.set(option.value, content);
      return content;
    } catch (error) {
      if (!host.renderFailure) {
        host.renderFailure = true;
        host.emit('checkbox-group-error', { source: 'renderOption', error });
        queueMicrotask(() => this.requestUpdate());
      }
      return host.lastGoodCustom.get(option.value);
    }
  }


  protected override shouldUpdate(changed: PropertyValues): boolean {
    const host = getCheckboxGroupHost(this);
    return !host.paused || changed.has('paused');
  }


  private readonly handleSlottedChange = (
    event: CustomEvent<{ checked?: boolean }>,
  ): void => {
    const host = getCheckboxGroupHost(this);
    if (host.optionItems.length || !(event.target instanceof HTMLElement))
      return;
    const checkbox = event.target as HTMLElement & {
      checked?: boolean;
      value?: unknown;
    };
    if (typeof checkbox.checked !== 'boolean') return;
    const next = [
      ...this.querySelectorAll<
        HTMLElement & { checked?: boolean; value?: unknown }
      >('war-checkbox'),
    ]
      .filter((item) => item.checked)
      .map((item) => item.value ?? item.getAttribute('value') ?? 'on');
    host.applyValue(next, 'user');
  };


  setOptionsLoader(
    loader: (() => Promise<readonly unknown[]>) | undefined,
  ): void {
    const host = getCheckboxGroupHost(this);
    host.loader = loader;
  }


  async loadOptions(): Promise<void> {
    const host = getCheckboxGroupHost(this);
    if (!host.loader) return;
    host.loading = true;
    try {
      host.options = await host.loader();
      host.normalizeCache = undefined;
      this.requestUpdate();
    } catch (error) {
      host.emit('checkbox-group-load-error', { error });
    } finally {
      host.loading = false;
    }
  }
}
