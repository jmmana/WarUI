import type { SwatchesHost } from './features.js';
import { WarColorPicker } from './war-color-picker.js';
import { rec } from './war-color-picker-a11y-internals.js';
import { verbosity, nameOrDescribe, STORE, memory } from './war-color-picker-a11y-naming.js';
import { contrastReport } from './war-color-picker-a11y-contrast.js';
import { ensureStyle } from './war-color-picker-a11y-inputs.js';

/* ---- live announcements (COLO-A08-F11) ---- */
interface Live {
  region?: HTMLElement;
  timer?: ReturnType<typeof setTimeout>;
  pending?: string;
  flip: boolean;
  keyboard: boolean;
}

const lives = new WeakMap<object, Live>();

const L = (host: SwatchesHost): Live => {
  let l = lives.get(host);
  if (!l) lives.set(host, (l = { flip: false, keyboard: false }));
  return l;
};

function speak(host: SwatchesHost, text: string): void {
  const l = L(host);
  if (!l.region) return;
  l.flip = !l.flip;
  // A hidden suffix makes a repeated message count as a change.
  l.region.textContent = l.flip ? text : `${text} `;
  host.event('announce', { message: text });
  (rec(host).onAnnounce as ((m: string) => void) | undefined)?.(text);
}

function changeMessage(host: SwatchesHost): string {
  const level = verbosity(host);
  const value = (host as unknown as { currentValue: string }).currentValue;
  const name = nameOrDescribe(host);
  const base =
    level === 'name' ? name : level === 'value' ? value : `${name}, ${value}`;
  const ref = contrastReport(host).find((e) => e.element === 'value');
  return ref
    ? `${base}, contrast ${ref.ratio} to 1 ${ref.pass ? 'pass' : 'fail'}`
    : base;
}

function schedule(host: SwatchesHost): void {
  if (rec(host).announceChanges === false || verbosity(host) === 'off') return;
  const l = L(host);
  const ms = Number(rec(host).announceDebounceMs ?? 150);
  if (!ms || ms < 0) return speak(host, changeMessage(host));
  if (l.timer) {
    l.pending = changeMessage(host);
    return;
  }
  speak(host, changeMessage(host));
  l.timer = setTimeout(() => {
    l.timer = undefined;
    if (l.pending) speak(host, l.pending);
    l.pending = undefined;
  }, ms);
}

export function wireLive(host: SwatchesHost): void {
  const l = L(host);
  if (l.region || !host.shadowRoot) return;
  ensureStyle(host);
  const region = host.ownerDocument.createElement('div');
  region.className = 'sr-live';
  region.setAttribute('aria-live', 'polite');
  region.setAttribute('aria-atomic', 'true');
  host.shadowRoot.append(region);
  l.region = region;
  host.shadowRoot.addEventListener(
    'keydown',
    (event) => {
      if ((event.target as HTMLElement).matches?.('[role="slider"]')) {
        l.keyboard = true;
        setTimeout(() => (l.keyboard = false), 0);
      }
    },
    true,
  );
  host.addEventListener('valueChange', (event) => {
    const d = (event as CustomEvent<{ reason?: string }>).detail;
    if (l.keyboard) return;
    if (d?.reason === 'api' && rec(host).announceProgrammatic === false) return;
    schedule(host);
  });
}

Object.defineProperty(WarColorPicker.prototype, 'announce', {
  value(this: SwatchesHost, text: string) {
    speak(this, String(text));
  },
});

Object.defineProperty(WarColorPicker.prototype, 'setVerbosity', {
  value(this: SwatchesHost, level: string) {
    rec(this).verbosity = level;
    if (rec(this).persistVerbosity === true)
      try {
        this.ownerDocument.defaultView?.localStorage.setItem(STORE, level);
      } catch {
        memory.set(this, level);
      }
    this.requestUpdate();
  },
});
