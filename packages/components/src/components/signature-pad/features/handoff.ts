/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument */
import { html, nothing } from 'lit';
import { parseStrokes } from '../signature-model.js';

type Host = Record<string, any>;

/** Announce the final handoff state to listeners and screen readers. */
function emitHandoffOutcome(host: Host): void {
  host.send('handoff', { state: host.handoffState });
  host.speak(
    host.text(
      `signatureHandoff${host.handoffState[0]!.toUpperCase()}${host.handoffState.slice(1)}`,
    ),
    'minimal',
  );
}

/** Run the handoff callback until it resolves or the signal aborts. */
function loadHandoffSignature(
  host: Host,
  abort: AbortController,
): Promise<string> {
  return Promise.race([
    host.handoff({
      id: globalThis.crypto?.randomUUID?.() ?? String(Math.random()),
      signal: abort.signal,
      offer: (code: string) => {
        host.handoffCode = code;
        host.speak(host.text('signatureHandoffWaiting', { code }), 'minimal');
      },
    }),
    new Promise<never>((_, reject) =>
      abort.signal.addEventListener('abort', () =>
        reject(new DOMException('Stopped', 'AbortError')),
      ),
    ),
  ]);
}

/** Starts signing on another device; see `startHandoff()` on the pad. */
export async function handleHandoffStart(host: Host): Promise<boolean> {
  if (!host.handoff || host.handoffState === 'waiting' || host.locked)
    return false;
  const abort = new AbortController();
  host.handoffAbort = abort;
  let timedOut = false;
  host.handoffState = 'waiting';
  host.handoffCode = '';
  const timer = setTimeout(() => {
    timedOut = true;
    abort.abort();
  }, host.handoffTimeout);
  host.speak(host.text('signatureHandoffWaiting', { code: '' }), 'minimal');
  try {
    host.setStrokes(parseStrokes(await loadHandoffSignature(host, abort)));
    host.handoffState = 'done';
  } catch (error) {
    host.handoffState = timedOut
      ? 'timeout'
      : abort.signal.aborted
        ? 'cancelled'
        : 'error';
    if (host.handoffState === 'error') host.fail(error);
  } finally {
    clearTimeout(timer);
    host.handoffAbort = undefined;
  }
  emitHandoffOutcome(host);
  return host.handoffState === 'done';
}

export function render(host: Host) {
  if (!host.handoff) return nothing;
  const state = host.handoffState;
  return html`<div part="handoff" class="toolbar">
    ${
      state === 'waiting'
        ? html`<p role="status">
              ${host.text('signatureHandoffWaiting', { code: host.handoffCode })}
            </p>
            <button
              type="button"
              data-action="handoff-cancel"
              @click=${() => void host.cancelHandoff()}
            >
              ${host.text('signatureHandoffCancel')}
            </button>`
        : html`<button
              type="button"
              data-action="handoff"
              ?disabled=${host.locked}
              @click=${() => void host.startHandoff()}
            >
              ${host.text('signatureHandoffStart')}
            </button>
            ${
              state === 'idle'
                ? nothing
                : html`<p role="status">
                    ${host.text(`signatureHandoff${state[0]!.toUpperCase()}${state.slice(1)}`)}
                  </p>`
            }`
    }
  </div>`;
}

export { handleHandoffStart as start };
