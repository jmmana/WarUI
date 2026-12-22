import type { ReactiveController, ReactiveControllerHost } from 'lit';
import type { QueryOption } from '@warlockcode/warui-core/query-builder/api';
import type { OptionsState } from './query-builder-editors.js';

export type OptionsLoader = () => Promise<readonly QueryOption[]>;

/** Runs each option loader once and keeps what it returned. */
export class OptionsController implements ReactiveController {
  private readonly cache = new WeakMap<OptionsLoader, OptionsState>();

  constructor(private readonly host: ReactiveControllerHost) {}

  hostConnected(): void {}

  /** What is known about a loader's options; the first call starts it. */
  getState(load: OptionsLoader): OptionsState {
    return this.cache.get(load) ?? this.loadOptions(load);
  }

  /** Runs a loader that failed once more. */
  loadAgain(load: OptionsLoader): void {
    this.loadOptions(load);
    this.host.requestUpdate();
  }

  private loadOptions(load: OptionsLoader): OptionsState {
    const loading: OptionsState = { state: 'loading', options: [] };
    this.cache.set(load, loading);
    const settle = (state: OptionsState) => {
      this.cache.set(load, state);
      this.host.requestUpdate();
    };
    void new Promise<readonly QueryOption[]>((resolve) => resolve(load())).then(
      (options) => settle({ state: 'ready', options }),
      () => settle({ state: 'error', options: [] }),
    );
    return loading;
  }
}
