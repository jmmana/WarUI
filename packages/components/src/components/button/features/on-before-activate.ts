/**
 * Activation veto (`onBeforeActivate`, `onActivateVetoed`,
 * `war-activate-vetoed`): a handler can refuse, or answer with a promise.
 */
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { getButtonRuntime } from '../button-host.js';
import { createPressEvent, emitVeto } from '../button-press.js';
import { isThenable } from '../button-state.js';
import type { WarButton } from '../war-button.js';

/**
 * Asks `onBeforeActivate`: `rejected` when it refuses, `deferred` while its
 * promise runs (then `proceed` or a veto), undefined to continue now.
 */
export function resolveBeforeActivate(
  host: WarButton,
  native: Event,
  proceed: () => void,
): 'rejected' | 'deferred' | undefined {
  const runtime = getButtonRuntime(host);
  const event = createPressEvent(runtime.pointerType ?? 'virtual', native);
  const verdict = host.onBeforeActivate?.(event);
  if (event.defaultPrevented || verdict === false) {
    emitVeto(host, event.defaultPrevented ? 'prevented' : 'false');
    return 'rejected';
  }
  if (!isThenable(verdict)) return undefined;
  const settle = () => {
    runtime.checking = false;
    host.requestUpdate();
  };
  runtime.checking = true;
  host.requestUpdate();
  verdict.then(
    (value) => {
      settle();
      if (value === false) emitVeto(host, 'false');
      else proceed();
    },
    (error: unknown) => {
      settle();
      emitVeto(host, 'rejected', error);
    },
  );
  return 'deferred';
}

/** Loads the activation feature this check plugs into. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'click');
  return {};
}
